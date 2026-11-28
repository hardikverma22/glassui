/**
 * The Meniscus lens. One full-quad fragment shader per surface:
 *  - shape: a rounded box, optionally smooth-unioned with a second box (droplets, necks, pours)
 *  - optics: circular bevel profile → refraction pull toward the centre at the rim, gentle
 *    magnification of the plateau, per-channel dispersion, mip-based frost
 *  - light: fresnel rim that faces the light, bevel specular, cursor glow, soft inner shade
 *  - a soft contact shadow outside the shape
 * All lengths arrive in CSS px; uDpr converts from device pixels.
 */
export const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

export const FRAG = /* glsl */ `#version 300 es
precision highp float;

uniform vec2  uRes;      // region size, device px
uniform float uDpr;
uniform vec4  uBody;     // cx, cy, hx, hy (css px, canvas space)
uniform float uRadius;
uniform vec4  uBlob;     // cx, cy, hx, hy  (hx <= 0 → none)
uniform vec2  uBlobRK;   // radius, smooth-union softness

uniform sampler2D uTex;
uniform float uHasTex;
uniform vec2  uOrigin;   // canvas top-left in viewport css px
uniform vec4  uBack;     // backdrop rect in viewport css px (x, y, w, h)
uniform float uLod;      // mip level for the frost
uniform float uFrostPx;  // frost radius in css px (for the tap spread)
uniform vec3  uBackFill; // colour for transparent backdrop pixels (glass on glass)

uniform float uRefract;
uniform float uBevel;
uniform float uMag;
uniform float uChroma;
uniform vec4  uTint;     // rgb + amount
uniform float uRim;
uniform float uSpec;
uniform vec2  uLight;    // pointer in canvas css px
uniform float uLightOn;
uniform vec3  uShadow;   // opacity, blur, offset y
uniform float uAlpha;    // materialise in/out
uniform float uPress;    // 0..1 pressed

out vec4 outColor;

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smin(float a, float b, float k) {
  if (k <= 0.0) return min(a, b);
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float scene(vec2 p) {
  float d = sdBox(p - uBody.xy, uBody.zw, uRadius);
  if (uBlob.z > 0.0) {
    float d2 = sdBox(p - uBlob.xy, uBlob.zw, uBlobRK.x);
    d = smin(d, d2, uBlobRK.y);
  }
  return d;
}

vec3 sampleBack(vec2 pCss, float lod) {
  vec2 uv = (uOrigin + pCss - uBack.xy) / uBack.zw;
  vec4 c = textureLod(uTex, uv, lod);
  return mix(uBackFill, c.rgb, c.a);
}

vec3 frostSample(vec2 pCss) {
  if (uFrostPx < 0.75) return sampleBack(pCss, 0.0);
  // 7-tap golden-angle spread on top of the mip level: smooth like a real blur, cheap.
  vec3 acc = sampleBack(pCss, uLod);
  float r = uFrostPx * 0.6;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.39996 + 0.5;
    float rr = r * sqrt((float(i) + 0.5) / 6.0);
    acc += sampleBack(pCss + vec2(cos(a), sin(a)) * rr, uLod);
  }
  return acc / 7.0;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float d = scene(p);
  float aa = max(fwidth(d), 0.5 / uDpr);

  // Outward normal of the shape (central differences on the distance field).
  vec2 e = vec2(0.6, 0.0);
  vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
  n = n / max(length(n), 1e-5);

  // ---- shadow (outside only) ----
  float sd = scene(p - vec2(0.0, uShadow.z * (1.0 - 0.5 * uPress)));
  float blur = max(uShadow.y * (1.0 - 0.35 * uPress), 1.0);
  float inside = 1.0 - smoothstep(-aa, aa, d);
  float shadowA = uShadow.x * (1.0 - smoothstep(-blur * 0.35, blur, sd)) * (1.0 - inside);
  vec4 shadow = vec4(0.0, 0.0, 0.0, shadowA);
  if (inside <= 0.0) {
    outColor = shadow * uAlpha;
    return;
  }

  float depth = max(-d, 0.0);
  float bevel = max(uBevel, 1.0);
  float t = clamp(depth / bevel, 0.0, 1.0);   // 0 at the rim, 1 on the plateau
  float edge = 1.0 - t;
  // Circular bevel profile: slope is steep at the rim and flattens toward the plateau.
  float slope = edge * edge * (3.0 - 2.0 * edge) ;
  float bend = pow(edge, 1.6) * uRefract * (1.0 + 0.25 * uPress);

  // Light direction (towards the light): a fixed sky light from the top-left, nudged by the pointer.
  vec2 skyL = normalize(vec2(-0.45, -0.9));
  vec2 toPtr = uLight - p;
  vec2 L = normalize(mix(skyL, normalize(toPtr + 1e-4), 0.3 * uLightOn));
  float facing = dot(n, L);

  // ---- body colour ----
  vec3 col = vec3(0.0);
  float baseA = 0.0;
  if (uHasTex > 0.5) {
    vec2 c = uBody.xy;
    vec2 q = c + (p - c) / mix(1.0, uMag, t);          // magnify the plateau only
    vec2 off = -n * bend;                               // pull from inside → rim stretches
    vec2 sp = q + off;
    if (uChroma > 0.001) {
      vec2 ch = n * bend * uChroma * 0.35;
      col.r = frostSample(sp - ch).r;
      col.g = frostSample(sp).g;
      col.b = frostSample(sp + ch).b;
    } else {
      col = frostSample(sp);
    }
    baseA = 1.0;
  }
  // Tint (glass colour). Without a backdrop texture the CSS blur behind shows through, so the
  // glass is just its tint at its own opacity (premultiplied once, below).
  if (uHasTex > 0.5) col = mix(col, uTint.rgb, uTint.a);
  else col = uTint.rgb;
  baseA = max(baseA, uTint.a);

  // Gentle inner shade on the side facing away from the light gives the bevel volume.
  col *= 1.0 - 0.04 * slope * max(-facing, 0.0) * uHasTex;
  // Brighten the plateau a touch, as a thick lens does.
  col = mix(col, vec3(1.0), 0.018 * t * uHasTex);

  // ---- highlights (additive white) ----
  float rimBand = 1.0 - smoothstep(0.0, 1.6, depth);
  float rimLit = rimBand * (0.28 + 0.72 * pow(max(facing, 0.0), 1.5));
  float rimBack = (1.0 - smoothstep(0.0, 1.1, depth)) * 0.38 * pow(max(-facing, 0.0), 2.0);
  float rim = uRim * (rimLit + rimBack);

  float spec = uSpec * pow(slope, 1.4) * pow(max(facing, 0.0), 5.0) * 0.55;
  // Inner caustic: a faint bright line just inside the bevel on the far side (light passing through).
  float caustic = uSpec * 0.07 * smoothstep(0.6, 0.0, abs(t - 0.45)) * pow(max(-facing, 0.0), 3.0) * uHasTex;
  float glowR = max(min(uBody.z, uBody.w) * 1.4, 40.0);
  float glow = 0.0 * glowR;
  float top = 0.05 * smoothstep(uBody.y + uBody.w * 0.2, uBody.y - uBody.w, p.y) * t;

  float hl = clamp(rim + spec + caustic + glow + top, 0.0, 1.0);

  vec4 glass = vec4(col * baseA, baseA);
  glass.rgb += vec3(hl);
  glass.a = min(1.0, glass.a + hl);
  glass *= inside;

  vec4 o = glass + shadow * (1.0 - glass.a);
  outColor = o * uAlpha;
}
`
