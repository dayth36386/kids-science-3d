import * as THREE from "three";

/** sRGB colour written as 0..255, turned into the linear light the renderer works in */
const SRGB = /* glsl */ `
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
`;

const NOISE = /* glsl */ `
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
`;

/* ------------------------------------------------------------------ the sky */

/** A big dome behind everything: clear blue overhead, a warm pale morning at the horizon. */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      ${SRGB}
      void main() {
        float y = vDir.y;
        vec3 top = srgb(92.0, 178.0, 236.0);
        vec3 horizon = srgb(222.0, 244.0, 236.0);
        vec3 below = srgb(234.0, 247.0, 230.0);
        vec3 col = y > 0.0 ? mix(horizon, top, pow(clamp(y * 1.5, 0.0, 1.0), 0.85)) : mix(horizon, below, clamp(-y * 3.0, 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/** The Sun's ball: brighter in the middle, so the bloom picks it up. */
export function sunMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vView;
      void main() {
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vView;
      ${SRGB}
      void main() {
        float mu = clamp(dot(normalize(vN), normalize(vView)), 0.0, 1.0);
        vec3 col = mix(srgb(255.0, 160.0, 70.0), srgb(255.0, 230.0, 150.0), pow(mu, 0.7));
        gl_FragColor = vec4(col * 2.4, 1.0);
      }`,
  });
}

/* ------------------------------------------------------------------ the pond */

export const RIPPLE_MAX = 6;

/**
 * The pond's surface: clear and pale where it's shallow, deeper green in the middle, glints of sunlight,
 * and rings where it was tapped. Drawn see-through so tadpoles show under it.
 */
export function pondMaterial(uniforms: {
  uTime: { value: number };
  uRipples: { value: THREE.Vector3[] };
}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      ...uniforms,
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main() {
        vUv = uv;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uRipples[${RIPPLE_MAX}];
      varying vec2 vUv;
      varying vec3 vWorld;
      ${SRGB}
      ${NOISE}
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        vec3 shallow = srgb(150.0, 214.0, 196.0);
        vec3 deep = srgb(46.0, 132.0, 130.0);
        vec3 col = mix(deep, shallow, smoothstep(0.25, 1.0, d));
        vec3 toEye = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - clamp(toEye.y, 0.0, 1.0), 3.0);
        // drifting glints of sunlight: small sparkles, brightest looking across the water, faint looking
        // straight down into it or from close by
        vec2 p = vWorld.xz * 30.0;
        float n = vnoise(p + vec2(uTime * 0.9, uTime * 0.5)) * vnoise(p * 1.7 - vec2(uTime * 0.65, 0.0));
        float glint = smoothstep(0.52, 0.74, n) * mix(0.3, 1.0, fres)
          * smoothstep(0.4, 2.4, length(cameraPosition - vWorld));
        col += srgb(255.0, 250.0, 230.0) * glint * 0.5;
        // rings spreading from taps
        float ring = 0.0;
        for (int i = 0; i < ${RIPPLE_MAX}; i++) {
          vec3 r = uRipples[i];
          float age = r.z;
          if (age < 0.0 || age > 2.0) continue;
          float dist = length(vWorld.xz - r.xy);
          float radius = 0.05 + age * 0.45;
          ring += smoothstep(0.035, 0.0, abs(dist - radius)) * (1.0 - age / 2.0);
          ring += smoothstep(0.03, 0.0, abs(dist - radius * 0.6)) * (1.0 - age / 2.0) * 0.6;
        }
        col = mix(col, vec3(1.0), clamp(ring, 0.0, 1.0) * 0.7);
        float alpha = mix(0.5, 0.32, smoothstep(0.55, 1.0, d));
        // looking across the water it mirrors the pale sky; looking straight down you see into it
        col = mix(col, srgb(222.0, 242.0, 246.0), fres * 0.35);
        alpha = mix(alpha, 0.85, fres * 0.3);
        gl_FragColor = vec4(col, alpha);
      }`,
  });
}

/* ------------------------------------------------------------------ inside the egg */

/**
 * The cut face of the egg: white all round, the yolk shrinking as the chick feeds on it, blood vessels
 * spreading early on, and the air pocket at the round end growing as hatching gets near.
 */
export function sliceMaterial(len: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uGrow: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() {
        vP = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGrow;
      varying vec2 vP;
      ${SRGB}
      void main() {
        float hl = ${(len / 2).toFixed(4)};
        vec3 white = srgb(250.0, 244.0, 222.0);
        vec3 yolk = srgb(255.0, 196.0, 40.0);
        vec3 vein = srgb(196.0, 46.0, 52.0);
        vec3 col = white;
        vec2 c = vec2(0.0, -hl * 0.12);
        float r = hl * 0.52 * (1.0 - 0.55 * uGrow);
        float dy = length(vP - c);
        col = mix(col, yolk, smoothstep(r + 0.003, r - 0.003, dy));
        // blood vessels spread over the yolk in the first week, then fade behind the growing chick
        float a = atan(vP.y - c.y, vP.x - c.x);
        float lines = abs(sin(a * 7.0 + sin(dy * 60.0) * 0.8));
        float veins = smoothstep(0.08, 0.0, lines) * smoothstep(r * 1.5, r * 0.2, dy);
        veins *= smoothstep(0.02, 0.18, uGrow) * (1.0 - smoothstep(0.55, 0.8, uGrow));
        col = mix(col, vein, veins * 0.85);
        // the air pocket at the round end
        float air = smoothstep(hl * (0.82 - 0.16 * uGrow), hl * (0.86 - 0.16 * uGrow), vP.y);
        col = mix(col, srgb(214.0, 220.0, 226.0), air);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
