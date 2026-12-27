const head = '#version 300 es\nprecision highp float;\n';

/** Flat sheet, optionally curved like a monitor. */
export const vert = (bend: number) => `${head}
in vec3 position; in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uBend;
out vec2 vUv; out vec3 vWorld; out float vDepth;
void main() {
  vUv = uv; vec3 p = position;
  ${bend ? 'p.z += uBend * p.x * p.x;' : ''}
  vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz;
  vec4 v = viewMatrix * w; vDepth = -v.z;
  gl_Position = projectionMatrix * v;
}`;

export const screenFrag = `${head}
in vec2 vUv; in vec3 vWorld; in float vDepth;
uniform sampler2D tMap; uniform vec3 uTint, uRoom; uniform float uOn, uFade, uShine, uBoot, uMirror, uLight, uTime;
out vec4 o;
void main() {
  vec2 p = (vUv - 0.5) * vec2(3.2, 2.0);
  vec2 q = abs(p) - vec2(1.6, 1.0) + 0.055;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.055;
  float a = 1.0 - smoothstep(-fwidth(d), fwidth(d) * 0.4, d);
  vec3 c = texture(tMap, vUv, uMirror * 3.6).rgb;
  // Switching on: a bright line runs down the glass, leaving the website behind it.
  float line = 1.15 - uBoot * 1.3;
  vec3 off = mix(uRoom, uTint, 0.22);
  c = mix(off, c, smoothstep(line - 0.04, line + 0.04, vUv.y));
  c += (1.0 - uMirror) * 0.5 * exp(-abs(vUv.y - line) * 60.0) * step(uBoot, 0.99);
  c = mix(uRoom * 0.75 + c * 0.12, c, uOn);
  float fog = smoothstep(9.5, 34.0, vDepth);
  c = mix(c, uRoom, fog);
  if (uMirror > 0.5) a *= uShine * exp(vWorld.y * 1.5) * mix(0.55, 0.22, uLight) * (1.0 - fog);
  a *= smoothstep(0.35, 1.7, vDepth);
  o = vec4(c, a * uFade);
}`;

/** Polished floor that takes on the light of each screen. */
export const floorFrag = (n: number) => `${head}
in vec2 vUv; in vec3 vWorld; in float vDepth;
uniform vec3 uRoom, uPos[${n}], uCol[${n}]; uniform float uLight;
out vec4 o;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = uRoom * mix(0.8, 0.975, uLight);
  for (int i = 0; i < ${n}; i++) { vec2 d = vWorld.xz - uPos[i].xz - vec2(0.0, 0.9); c += uCol[i] * 0.5 * exp(-dot(d, d) * vec2(0.16, 0.0).x); }
  c += (grain(gl_FragCoord.xy) - 0.5) / 160.0;
  o = vec4(c, 1.0 - smoothstep(7.0, 24.0, vDepth));
}`;

export const backVert = `${head}
in vec2 position; in vec2 uv; out vec2 vAt;
void main() { vAt = position; gl_Position = vec4(position, 0.0, 1.0); }`;
export const backFrag = `${head}
in vec2 vAt; uniform vec3 uRoom, uGlow; uniform vec2 uGlowAt; uniform float uAspect, uLight; out vec4 o;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 d = (vAt - uGlowAt) * vec2(uAspect, 1.0);
  vec3 c = uRoom + uGlow * 0.34 * exp(-dot(d, d) * 0.75) * (1.0 - uLight);
  c *= 1.0 + 0.03 * vAt.y * uLight;
  c += (grain(gl_FragCoord.xy) - 0.5) / 130.0;
  o = vec4(c, 1.0);
}`;

/** Dust in the light of the screens. */
export const dustVert = `${head}
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform float uTime, uDpr; uniform vec3 uCam; out float vA;
void main() {
  vec3 box = vec3(12.0, 5.0, 16.0);
  vec3 drift = vec3(sin(uTime * 0.13 + position.z * 40.0) * 0.4, uTime * (0.03 + position.x * 0.05), uTime * 0.04);
  vec3 p = fract(position + (drift - vec3(uCam.x, 0.0, uCam.z)) / box) * box + vec3(uCam.x - 6.0, 0.0, uCam.z - 16.0);
  vec4 v = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * v;
  gl_PointSize = uDpr * clamp((5.0 + position.y * 9.0) / -v.z, 1.0, 9.0);
  vA = smoothstep(0.4, 2.5, -v.z) * smoothstep(16.0, 6.0, -v.z) * (0.4 + 0.6 * sin(uTime * 0.7 + position.x * 60.0) * 0.5 + 0.3);
}`;
export const dustFrag = `${head}
in float vA; uniform float uLight; uniform vec3 uGlow; out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5);
  o = vec4(mix(vec3(1.0, 0.95, 0.86), uGlow * 1.6, 0.25), smoothstep(0.5, 0.1, d) * vA * 0.5 * (1.0 - uLight));
}`;
