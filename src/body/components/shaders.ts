import * as THREE from "three";

type Uniform<T> = { value: T };

/* ------------------------------------------------------------------ shared GLSL */

/** Soft light from the upper front right, a little light through the edges, and a wet shine. */
const SHADE = /* glsl */ `
const vec3 LIGHT = vec3(0.4472, 0.7155, 0.5367);
vec3 shade(vec3 base, vec3 n, vec3 v, float wet) {
  float wrap = max((dot(n, LIGHT) + 0.45) / 1.45, 0.0);
  float hemi = 0.5 + 0.5 * n.y;
  vec3 col = base * (0.3 + 0.62 * wrap + 0.16 * hemi);
  float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5);
  col += rim * 0.28 * mix(base, vec3(1.0, 0.92, 0.95), 0.55);
  vec3 h = normalize(LIGHT + v);
  col += pow(max(dot(n, h), 0.0), 56.0) * wet;
  return col;
}
`;

const WORLD_VERTEX = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

/* ------------------------------------------------------------------ organs */

export type OrganUniforms = {
  uColor: Uniform<THREE.Color>;
  uGlow: Uniform<number>;
  uOpacity: Uniform<number>;
  uTime: Uniform<number>;
};

/** A soft, slightly wet organ that can glow when its name is showing and fade when it's in the way. */
export function organMaterial(
  color: string | Uniform<THREE.Color>,
  time: Uniform<number>,
  {
    wet = 0.28,
    glow = { value: 0 },
    opacity,
  }: { wet?: number; glow?: Uniform<number>; opacity?: Uniform<number> } = {},
) {
  const uniforms: OrganUniforms = {
    uColor:
      typeof color === "string" ? { value: new THREE.Color(color) } : color,
    uGlow: glow,
    uOpacity: opacity ?? { value: 1 },
    uTime: time,
  };
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: opacity !== undefined,
    vertexShader: WORLD_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uGlow;
      uniform float uOpacity;
      uniform float uTime;
      varying vec3 vW;
      varying vec3 vN;
      ${SHADE}
      void main() {
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(cameraPosition - vW);
        vec3 col = shade(uColor, n, v, ${wet.toFixed(3)});
        col += uColor * uGlow * (0.34 + 0.12 * sin(uTime * 4.0));
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

/** Flat colour with no shading (eyes, cheeks), fading along with `opacity`. */
export function flatMaterial(
  color: string,
  opacity: Uniform<number>,
  scale = 1,
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: opacity,
    },
    transparent: true,
    vertexShader: /* glsl */ `
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity * ${scale.toFixed(3)});
      }
    `,
  });
}

/* ------------------------------------------------------------------ the digestive tube */

export type TractUniforms = {
  uTime: Uniform<number>;
  uKS: Uniform<number>;
  uBulge: Uniform<number>;
  uWave: Uniform<number>;
  uChurn: Uniform<number>;
  uKhao: Uniform<THREE.Vector3>;
  uWin: Uniform<number>;
  uSee: Uniform<number>;
  uColors: Uniform<THREE.Color[]>;
  uGlow: Uniform<number[]>;
};

/**
 * The tube, drawn twice: its inside wall (solid, darker) and its outside wall, which opens a see-through window
 * round Khao so the bite can be followed inside. It bulges where Khao squeezes through, squeezes in waves, and
 * the stomach churns.
 */
export function tractMaterial(uniforms: TractUniforms, inner: boolean) {
  return new THREE.ShaderMaterial({
    uniforms,
    side: inner ? THREE.BackSide : THREE.FrontSide,
    transparent: !inner,
    defines: inner ? { INNER: "" } : {},
    vertexShader: /* glsl */ `
      attribute float aS;
      attribute float aR;
      attribute float aSeg;
      uniform float uTime;
      uniform float uKS;
      uniform float uBulge;
      uniform float uWave;
      uniform float uChurn;
      varying vec3 vW;
      varying vec3 vN;
      varying float vS;
      varying float vSeg;
      void main() {
        float d = aS - uKS;
        float bulge = uBulge * exp(-d * d / 0.004);
        bool stomach = abs(aSeg - 3.0) < 0.5;
        float crest = pow(0.5 + 0.5 * sin(aS * 34.0 - uTime * 4.2), 4.0);
        float squeeze = stomach ? 0.0 : uWave * aR * 0.28 * crest;
        float churn = stomach
          ? uChurn * aR * 0.16 * sin(aS * 26.0 - uTime * 5.0 + position.y * 40.0)
          : 0.0;
        vec3 p = position + normal * (bulge - squeeze + churn);
        vec4 w = modelMatrix * vec4(p, 1.0);
        vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vS = aS;
        vSeg = aSeg;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColors[7];
      uniform float uGlow[7];
      uniform vec3 uKhao;
      uniform float uWin;
      uniform float uSee;
      uniform float uTime;
      varying vec3 vW;
      varying vec3 vN;
      varying float vS;
      varying float vSeg;
      ${SHADE}
      void main() {
        int s = int(vSeg + 0.5);
        vec3 base = uColors[s];
        // rings of folds round the tube
        base *= 0.9 + 0.1 * (0.5 + 0.5 * sin(vS * 170.0));
        vec3 n = normalize(vN);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(cameraPosition - vW);
        float glow = uGlow[s] * (0.32 + 0.12 * sin(uTime * 4.0));
      #ifdef INNER
        vec3 col = shade(base * 0.7, n, v, 0.12) + base * glow * 0.6;
        gl_FragColor = vec4(col, 1.0);
      #else
        vec3 col = shade(base, n, v, 0.3) + base * glow;
        float win = (1.0 - smoothstep(uWin * 0.55, uWin, distance(vW, uKhao))) * uSee;
        float edge = pow(1.0 - abs(dot(n, v)), 2.0);
        gl_FragColor = vec4(col, 1.0 - win * (0.9 - 0.55 * edge));
      #endif
      }
    `,
  });
}

/* ------------------------------------------------------------------ the skin */

export type SkinUniforms = {
  uShell: Uniform<number>;
  uSkin: Uniform<THREE.Color>;
  uShorts: Uniform<THREE.Color>;
  uRim: Uniform<THREE.Color>;
};

/** A jelly child: solid enough to be a person, clear enough to see inside, brightest at the edges. */
export function skinMaterial(uniforms: SkinUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: WORLD_VERTEX,
    fragmentShader: /* glsl */ `
      uniform float uShell;
      uniform vec3 uSkin;
      uniform vec3 uShorts;
      uniform vec3 uRim;
      varying vec3 vW;
      varying vec3 vN;
      ${SHADE}
      void main() {
        vec3 n = normalize(vN);
        vec3 v = normalize(cameraPosition - vW);
        float edge = pow(1.0 - abs(dot(n, v)), 2.0);
        float shorts = smoothstep(0.96, 1.0, vW.y) * (1.0 - smoothstep(1.5, 1.54, vW.y))
          * (1.0 - smoothstep(0.58, 0.62, abs(vW.x)));
        vec3 base = mix(uSkin, uShorts, shorts);
        vec3 col = shade(base, n, v, 0.18) + edge * uRim * 0.3;
        float a = mix(mix(0.04, 0.6, uShell), mix(0.32, 0.9, uShell), edge);
        a = min(1.0, a + shorts * 0.14 * uShell);
        gl_FragColor = vec4(col, a);
      }
    `,
  });
}

/* ------------------------------------------------------------------ sparks */

/** Round glowing dots, sized in scene units; each has its own colour and opacity. */
export function sparkMaterial(px: Uniform<number>) {
  return new THREE.ShaderMaterial({
    uniforms: { uPx: px },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute vec4 aColor;
      uniform float uPx;
      varying vec4 vColor;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aColor.a > 0.003 ? aSize * uPx / -mv.z : 0.0;
        vColor = aColor;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 vColor;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float a = (1.0 - smoothstep(0.55, 1.0, d)) * vColor.a;
        if (a < 0.01) discard;
        vec3 col = vColor.rgb * (1.0 + 0.8 * (1.0 - smoothstep(0.0, 0.55, d)));
        gl_FragColor = vec4(col, a);
      }
    `,
  });
}

/* ------------------------------------------------------------------ the room */

/** The round floor the child stands on, with a soft shadow under the feet. */
export function floorMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color("#e6ddff") },
      uShadow: { value: new THREE.Color("#a99be0") },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vXZ;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vXZ = w.xz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform vec3 uShadow;
      varying vec2 vXZ;
      float foot(vec2 p, vec2 c) {
        vec2 q = (p - c) * vec2(1.0, 0.7);
        return exp(-dot(q, q) / 0.03);
      }
      void main() {
        float r = length(vXZ * vec2(1.0, 1.25));
        float disc = 1.0 - smoothstep(1.4, 2.6, r);
        float shadow = 0.45 * exp(-dot(vXZ * vec2(1.0, 1.5), vXZ * vec2(1.0, 1.5)) / 0.5)
          + 0.35 * (foot(vXZ, vec2(0.28, 0.08)) + foot(vXZ, vec2(-0.28, 0.08)));
        vec3 col = mix(uColor, uShadow, clamp(shadow, 0.0, 1.0));
        gl_FragColor = vec4(col, disc * (0.6 + 0.4 * clamp(shadow, 0.0, 1.0)));
      }
    `,
  });
}

/** A soft lilac room all round, lighter low down, with a glow behind the child. */
export function backdropMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLow: { value: new THREE.Color("#f3eeff") },
      uHigh: { value: new THREE.Color("#ddd2ff") },
      uGlow: { value: new THREE.Color("#fff6fb") },
    },
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uLow;
      uniform vec3 uHigh;
      uniform vec3 uGlow;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(uLow, uHigh, smoothstep(-0.05, 0.7, d.y));
        float glow = pow(max(dot(d, normalize(vec3(0.0, 0.12, -1.0))), 0.0), 6.0);
        col = mix(col, uGlow, glow * 0.7);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
