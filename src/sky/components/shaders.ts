import * as THREE from "three";

/* ------------------------------------------------------------------ eclipse shadow on a lit material */

/**
 * GLSL: how much of the Sun's disc a surface point can see past one round occluder (the Moon for Earth, Earth for
 * the Moon). Worked out from the overlap of the two discs as seen from that point, so umbra and penumbra fall out
 * of the geometry on their own.
 */
const VISIBILITY = /* glsl */ `
uniform vec3 uSunPos;
uniform float uSunR;
uniform vec3 uOccPos;
uniform float uOccR;
varying vec3 vEclWorld;

float discOverlap(float r1, float r2, float d) {
  if (d >= r1 + r2) return 0.0;
  if (d <= abs(r1 - r2)) { float r = min(r1, r2); return PI * r * r; }
  float a = r1 * r1 * acos(clamp((d * d + r1 * r1 - r2 * r2) / (2.0 * d * r1), -1.0, 1.0));
  float b = r2 * r2 * acos(clamp((d * d + r2 * r2 - r1 * r1) / (2.0 * d * r2), -1.0, 1.0));
  float c = 0.5 * sqrt(max((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2), 0.0));
  return a + b - c;
}

float sunVisibility(vec3 p) {
  vec3 toSun = uSunPos - p;
  vec3 toOcc = uOccPos - p;
  float dSun = length(toSun);
  float dOcc = length(toOcc);
  vec3 s = toSun / dSun;
  vec3 o = toOcc / dOcc;
  if (dot(s, o) <= 0.0) return 1.0;
  float aSun = asin(clamp(uSunR / dSun, 0.0, 1.0));
  float aOcc = asin(clamp(uOccR / dOcc, 0.0, 1.0));
  float sep = atan(length(cross(s, o)), dot(s, o));
  return 1.0 - discOverlap(aSun, aOcc, sep) / (PI * aSun * aSun);
}
`;

export type ShadowUniforms = {
  uSunPos: { value: THREE.Vector3 };
  uSunR: { value: number };
  uOccPos: { value: THREE.Vector3 };
  uOccR: { value: number };
  /** Moon only: strength of the copper glow inside Earth's shadow */
  uBlood: { value: number };
};

export function shadowUniforms(
  sun: THREE.Vector3,
  sunR: number,
  occ: THREE.Vector3,
  occR: number,
): ShadowUniforms {
  return {
    uSunPos: { value: sun },
    uSunR: { value: sunR },
    uOccPos: { value: occ },
    uOccR: { value: occR },
    uBlood: { value: 0 },
  };
}

/** Adds the eclipse shadow to a standard material. `blood` also paints the copper glow a Moon gets in Earth's shadow. */
export function withEclipseShadow<T extends THREE.MeshStandardMaterial>(
  mat: T,
  uniforms: ShadowUniforms,
  blood = false,
) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vEclWorld;",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvEclWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${VISIBILITY}\nuniform float uBlood;`,
      )
      .replace(
        "#include <lights_fragment_end>",
        /* glsl */ `#include <lights_fragment_end>
        float eclVis = sunVisibility(vEclWorld);
        reflectedLight.directDiffuse *= eclVis;
        reflectedLight.directSpecular *= eclVis;
        ${
          blood
            ? /* glsl */ `
        // sunlight bent through Earth's air reaches into the shadow: red in the middle, a turquoise hint at the edge
        float deep = 1.0 - eclVis;
        vec3 copper = vec3(0.36, 0.07, 0.025) * deep * deep;
        float edge = smoothstep(0.02, 0.12, eclVis) * smoothstep(0.32, 0.12, eclVis);
        vec3 teal = vec3(0.05, 0.22, 0.26) * edge;
        reflectedLight.indirectDiffuse += diffuseColor.rgb * (copper + teal) * uBlood;`
            : ""
        }`,
      );
  };
  mat.customProgramCacheKey = () => (blood ? "eclipse-blood" : "eclipse");
  return mat;
}

/* ------------------------------------------------------------------ the Sun's surface */

const NOISE = /* glsl */ `
// hash after Inigo Quilez
float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p *= 2.02; a *= 0.5; } return s; }
`;

export function sunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vObj;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vObj = position;
        vNormalV = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vObj;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      ${NOISE}
      void main() {
        vec3 p = normalize(vObj);
        float t = uTime * 0.05;
        float cells = fbm3(p * 6.0 + vec3(t, -t * 0.7, t * 0.4));
        float fine = fbm3(p * 22.0 - vec3(t * 2.0));
        float g = cells * 0.75 + fine * 0.35;
        float mu = clamp(dot(normalize(vNormalV), normalize(-vViewPos)), 0.0, 1.0);
        float limb = 0.55 + 0.45 * pow(mu, 0.6);
        vec3 deep = vec3(1.0, 0.36, 0.06);
        vec3 bright = vec3(1.0, 0.82, 0.32);
        vec3 col = mix(deep, bright, smoothstep(0.35, 0.75, g)) * limb;
        gl_FragColor = vec4(col * 2.6, 1.0);
      }`,
  });
}

/* ------------------------------------------------------------------ shadow cones */

/**
 * A see-through cone of shadow. The mesh's y axis runs from the occluder away from the Sun; the shader sets the
 * radius at each end, so one geometry serves both the narrowing umbra and the widening penumbra.
 */
export function coneMaterial(color: string, rim: string) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uR0: { value: 1 },
      uR1: { value: 1 },
      uLen: { value: 1 },
      uOpacity: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uRim: { value: new THREE.Color(rim) },
    },
    vertexShader: /* glsl */ `
      uniform float uR0;
      uniform float uR1;
      uniform float uLen;
      varying float vT;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float t = position.y;
        float r = mix(uR0, uR1, t);
        vec3 p = vec3(position.x * r, t * uLen, position.z * r);
        vec3 n = normalize(vec3(position.x, (uR0 - uR1) / uLen, position.z));
        vT = t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * n);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform vec3 uRim;
      varying float vT;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        // clamp: rounding can push the dot product a hair past 1, and pow() of a negative number is NaN,
        // which the bloom pass would spread into a whole black frame
        float facing = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float rim = pow(1.0 - facing, 2.5);
        float along = (1.0 - smoothstep(0.55, 1.0, vT)) * smoothstep(0.0, 0.04, vT);
        vec3 col = mix(uColor, uRim, rim);
        float a = uOpacity * along * mix(0.5, 1.0, rim);
        gl_FragColor = vec4(col, a);
      }`,
  });
}

export function coneGeometry() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 72, 24, true);
  g.translate(0, 0.5, 0);
  return g;
}

/* ------------------------------------------------------------------ Earth's air */

export function atmosphereMaterial(sun: THREE.Vector3) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uSun: { value: sun } },
    vertexShader: /* glsl */ `
      varying vec3 vWorldN;
      varying vec3 vWorldPos;
      void main() {
        vWorldN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorldPos = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun;
      varying vec3 vWorldN;
      varying vec3 vWorldPos;
      void main() {
        vec3 v = normalize(cameraPosition - vWorldPos);
        // back faces of a slightly larger shell: brightest right at Earth's edge, fading outwards
        float edge = smoothstep(0.0, 0.3, abs(dot(v, vWorldN)));
        float day = smoothstep(-0.25, 0.5, dot(vWorldN, normalize(uSun - vWorldPos)));
        vec3 col = vec3(0.35, 0.66, 1.0) * pow(edge, 1.5) * day * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/* ------------------------------------------------------------------ the sky, seen from the ground */

export const SKY_FRAGMENT = /* glsl */ `
#define PI 3.141592653589793
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uR;
uniform float uSolar;
uniform float uLunar;
uniform float uCover;
uniform float uAnnular;
uniform float uTime;
uniform vec3 uDayTop;
uniform vec3 uDayLow;
uniform vec3 uNightTop;
uniform vec3 uNightLow;
uniform vec3 uGlow;
uniform vec3 uHillFar;
uniform vec3 uHillNear;
varying vec2 vUv;

${NOISE}

// hash after The Art of Code (Martijn Steinrucken)
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float discOverlap(float r1, float r2, float d) {
  if (d >= r1 + r2) return 0.0;
  if (d <= abs(r1 - r2)) { float r = min(r1, r2); return PI * r * r; }
  float a = r1 * r1 * acos(clamp((d * d + r1 * r1 - r2 * r2) / (2.0 * d * r1), -1.0, 1.0));
  float b = r2 * r2 * acos(clamp((d * d + r2 * r2 - r1 * r1) / (2.0 * d * r2), -1.0, 1.0));
  float c = 0.5 * sqrt(max((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2), 0.0));
  return a + b - c;
}

// twinkling stars, in screen pixels
float stars(vec2 px) {
  vec2 cell = floor(px / 26.0);
  vec2 f = fract(px / 26.0) - 0.5;
  float h = hash21(cell);
  if (h < 0.78) return 0.0;
  vec2 off = vec2(hash21(cell + 3.1), hash21(cell + 7.7)) - 0.5;
  float d = length(f - off * 0.7);
  float tw = 0.65 + 0.35 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
  return smoothstep(0.09, 0.0, d) * tw * (h - 0.78) * 4.5;
}

// rolling hills with round trees and a temple spire, all in silhouette; returns 0 sky, 1 far hill, 2 near hill
float land(vec2 uv, float aspect) {
  float x = uv.x * aspect;
  float far = 0.2 + 0.025 * sin(x * 2.6 + 1.3) + 0.018 * sin(x * 6.1 + 0.4);
  // chedi (stupa) on the far hill: bell, then a thin spire
  float cx = 0.78 * aspect;
  float dx = abs(x - cx);
  float bell = far + 0.045 * smoothstep(0.05, 0.0, dx) + 0.03 * smoothstep(0.035, 0.0, dx);
  float spire = far + 0.075 + 0.07 * (1.0 - smoothstep(0.0, 0.012, dx));
  float temple = max(bell, dx < 0.012 ? spire : 0.0);
  temple = max(temple, far + (dx < 0.065 ? 0.018 : 0.0));
  if (uv.y < max(far, temple)) {
    float near = 0.11 + 0.035 * sin(x * 1.9 + 2.2) + 0.012 * sin(x * 8.3 + 0.5);
    // trees: round crowns on short trunks along the near hill
    float tree = 0.0;
    for (int i = 0; i < 7; i++) {
      float tx = (0.06 + float(i) * 0.16 + 0.03 * sin(float(i) * 5.3)) * aspect;
      float s = 0.028 + 0.012 * fract(float(i) * 0.618);
      float base = 0.11 + 0.035 * sin(tx * 1.9 + 2.2);
      vec2 c = vec2(tx, base + s * 1.6);
      float crown = length(vec2(x, uv.y) - c) < s ? 1.0 : 0.0;
      float trunk = (abs(x - tx) < 0.004 && uv.y < c.y) ? 1.0 : 0.0;
      tree = max(tree, max(crown, trunk));
    }
    return (uv.y < near || tree > 0.5) ? 2.0 : 1.0;
  }
  return 0.0;
}

vec3 solarSky(vec2 px, vec2 uv, float aspect) {
  vec2 p = (px - uCenter) / uR;
  float mr = mix(1.035, 0.9, uAnnular);
  vec2 dir = normalize(vec2(1.0, 0.32));
  float sep = (1.0 - uCover) * (1.0 + mr) * 1.04;
  vec2 mc = dir * sep;
  float covered = discOverlap(1.0, mr, sep) / PI;
  float light = 1.0 - covered;
  // the sky only really darkens in the last few percent
  float day = smoothstep(0.0, 0.18, light);

  float h = uv.y;
  vec3 dayCol = mix(uDayLow, uDayTop, smoothstep(0.15, 0.95, h));
  vec3 nightCol = mix(uNightLow, uNightTop, smoothstep(0.1, 0.8, h));
  // during totality the whole horizon glows like a sunset
  nightCol += uGlow * smoothstep(0.42, 0.18, h) * 0.55;
  vec3 col = mix(nightCol, dayCol, day);
  col += vec3(stars(px)) * (1.0 - day) * 1.4;

  float r = length(p);
  // glare around the visible Sun
  col += vec3(1.0, 0.86, 0.6) * exp(-max(r - 1.0, 0.0) * 2.2) * 0.55 * light * light;

  // corona: soft pearly streamers around a covered Sun
  float corona = smoothstep(0.93, 1.0, covered) * (1.0 - uAnnular);
  if (r > 1.0) {
    float ang = atan(p.y, p.x);
    float streak = 0.55 + 0.45 * fbm3(vec3(cos(ang) * 3.0, sin(ang) * 3.0, r * 0.6 - uTime * 0.03));
    float fall = exp(-(r - 1.0) * 2.6) * streak + exp(-(r - 1.0) * 9.0) * 0.8;
    col += vec3(0.92, 0.95, 1.0) * fall * corona * 1.6;
  }

  // the Sun's disc, minus the Moon
  float sunEdge = 1.0 - smoothstep(1.0 - 2.0 / uR, 1.0, r);
  float moonD = length(p - mc);
  float inMoon = 1.0 - smoothstep(mr - 1.5 / uR, mr, moonD);
  float limb = 0.6 + 0.4 * sqrt(max(1.0 - r * r, 0.0));
  vec3 sunCol = vec3(1.0, 0.9, 0.62) * limb * 3.2;
  // the last sliver flares up: Baily's beads and the diamond ring
  float sliver = smoothstep(0.9, 0.995, covered) * (1.0 - uAnnular);
  sunCol *= 1.0 + sliver * 3.0;
  col = mix(col, sunCol, sunEdge * (1.0 - inMoon));
  if (sliver > 0.0) {
    vec2 bead = -normalize(mc + vec2(1e-4)) * 1.0;
    float bd = length(p - bead);
    col += vec3(1.0, 0.95, 0.85) * exp(-bd * 5.0) * sliver * 2.4;
    // a little star-shaped sparkle
    vec2 q = abs(p - bead);
    col += vec3(1.0) * sliver * (exp(-q.x * 40.0) * exp(-q.y * 2.5) + exp(-q.y * 40.0) * exp(-q.x * 2.5)) * 0.9;
  }
  // the Moon itself: almost black, with a faint glow from Earth
  col = mix(col, vec3(0.025, 0.03, 0.06), inMoon * sunEdge);
  // against the bright sky the Moon is barely there: just a hint, so children can see where it is
  col = mix(col, vec3(0.03, 0.035, 0.07), inMoon * (1.0 - sunEdge) * mix(0.22, 1.0, 1.0 - day));

  // ground
  float l = land(uv, aspect);
  if (l > 0.5) {
    vec3 g = l > 1.5 ? uHillNear : uHillFar;
    vec3 gDay = g;
    vec3 gNight = g * 0.12 + vec3(0.01, 0.012, 0.03);
    col = mix(gNight, gDay, day);
  }
  return col;
}

vec3 lunarSky(vec2 px, vec2 uv, float aspect) {
  vec2 p = (px - uCenter) / uR;
  float r = length(p);
  // Earth's shadow: dark umbra and wider penumbra, sliding in from the left
  float UR = 2.7;
  float PR = 4.7;
  vec2 dir = normalize(vec2(-1.0, 0.18));
  vec2 sc = dir * (1.0 - uCover) * (UR + 1.0) * 1.08;
  float sd = length(p - sc);
  float inUmbra = 1.0 - smoothstep(UR - 0.05, UR + 0.05, sd);
  float inPen = 1.0 - smoothstep(UR, PR, sd);
  // how much of the Moon is still in direct sunlight sets the brightness of the sky glow
  float lit = 1.0 - discOverlap(1.0, UR, length(sc)) / PI;

  float h = uv.y;
  vec3 col = mix(uNightLow, uNightTop, smoothstep(0.05, 0.85, h));
  col += vec3(stars(px)) * (0.55 + 0.6 * (1.0 - lit));
  // moonlight halo
  col += vec3(0.75, 0.8, 1.0) * exp(-max(r - 1.0, 0.0) * 2.4) * 0.35 * lit;

  float disc = 1.0 - smoothstep(1.0 - 2.0 / uR, 1.0, r);
  if (disc > 0.0) {
    vec3 n = vec3(p, sqrt(max(1.0 - r * r, 0.0)));
    float maria = fbm3(n * 2.2 + 4.0);
    float grain = fbm3(n * 14.0);
    vec3 surf = vec3(0.92, 0.93, 0.98) * (0.78 - smoothstep(0.48, 0.6, maria) * 0.26 + (grain - 0.5) * 0.12);
    surf *= 0.82 + 0.18 * n.z;
    vec3 litCol = surf * 1.45 * (1.0 - 0.5 * inPen);
    float deep = clamp(1.0 - sd / UR, 0.0, 1.0);
    vec3 red = surf * mix(vec3(0.46, 0.11, 0.05), vec3(0.2, 0.035, 0.025), deep);
    // a thin turquoise band right at the shadow's edge
    float band = smoothstep(UR - 0.35, UR - 0.05, sd) * inUmbra;
    red += surf * vec3(0.06, 0.22, 0.24) * band;
    col = mix(col, mix(litCol, red, inUmbra), disc);
  }

  float l = land(uv, aspect);
  if (l > 0.5) {
    vec3 g = (l > 1.5 ? uHillNear : uHillFar) * 0.14 + vec3(0.01, 0.012, 0.035);
    col = g + vec3(0.04, 0.05, 0.09) * lit * (l > 1.5 ? 0.4 : 1.0);
  }
  return col;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes;
  float aspect = uRes.x / uRes.y;
  float amount = max(uSolar, uLunar);
  // an iris that opens from the Sun (or Moon) outwards
  float reach = length(uRes) * 1.05;
  float iris = 1.0 - smoothstep(amount * reach - 90.0, amount * reach, length(px - uCenter));
  float a = amount >= 0.999 ? 1.0 : iris;
  if (a <= 0.0) discard;
  vec3 col = uLunar > uSolar ? lunarSky(px, uv, aspect) : solarSky(px, uv, aspect);
  gl_FragColor = vec4(col, a);
}
`;

export const SKY_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
