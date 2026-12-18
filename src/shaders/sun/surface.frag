#include "../nebula/noise.glsl";

uniform float uTime;
uniform int uOctaves;
uniform float uActivity;
uniform float uFlareIntensity;
uniform vec3 uFlareDir;
uniform float uCameraDist;

varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vWorldPos;

// Simple 3D cellular granulation
float granulation(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    float minDist = 1.0;
    for (int x = -1; x <= 1; x++) {
        for (int y = -1; y <= 1; y++) {
            for (int z = -1; z <= 1; z++) {
                vec3 neighbor = vec3(float(x), float(y), float(z));
                vec3 cell = i + neighbor;
                vec3 rnd = vec3(
                    fract(sin(dot(cell, vec3(127.1, 311.7, 74.7))) * 43758.5453),
                    fract(sin(dot(cell, vec3(269.5, 183.3, 246.1))) * 43758.5453),
                    fract(sin(dot(cell, vec3(113.5, 271.9, 124.6))) * 43758.5453)
                );
                vec3 diff = neighbor + rnd - f;
                minDist = min(minDist, dot(diff, diff));
            }
        }
    }
    return 1.0 - clamp(sqrt(minDist), 0.0, 1.0);
}

void main() {
    vec3 dir = normalize(vLocalPos);

    // Animated plasma turbulence (seamless 3D noise)
    float plasma = warpedFbm(dir * 3.2, uTime * 1.4, uOctaves);

    // Solar granulation (detail increases when zooming closer)
    float zoomFactor = clamp(18.0 / max(uCameraDist, 3.0), 0.6, 2.2);
    float gran = granulation(dir * (18.0 * zoomFactor) + vec3(uTime * 0.15));
    float granMask = mix(0.0, 0.25, clamp(zoomFactor - 0.5, 0.0, 1.0));

    // Dynamic sunspots (dark umbra + lighter penumbra)
    float spotNoise = snoise(dir * 4.5 + vec3(0.0, uTime * 0.02, 0.0));
    float umbra = smoothstep(0.62, 0.78, spotNoise) * uActivity;
    float penumbra = smoothstep(0.50, 0.64, spotNoise) * uActivity;

    // Temperature-inspired color palette
    vec3 deepRed = vec3(0.85, 0.18, 0.02);
    vec3 brightOrange = vec3(1.0, 0.48, 0.05);
    vec3 hotGold = vec3(1.0, 0.82, 0.28);
    vec3 whiteHot = vec3(1.0, 0.96, 0.84);

    float temp = clamp(plasma * 0.85 + gran * granMask, 0.0, 1.0);
    vec3 color = mix(deepRed, brightOrange, smoothstep(0.15, 0.45, temp));
    color = mix(color, hotGold, smoothstep(0.45, 0.75, temp));
    color = mix(color, whiteHot, smoothstep(0.75, 0.98, temp));

    // Apply sunspots
    color = mix(color, deepRed * 0.45, penumbra * 0.65);
    color = mix(color, vec3(0.08, 0.02, 0.01), umbra * 0.88);

    // Localized solar flare burst
    float flareDot = max(0.0, dot(dir, normalize(uFlareDir)));
    float flareMask = pow(flareDot, 10.0) * uFlareIntensity;
    color += whiteHot * flareMask * 2.2;

    // Subtle limb darkening
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = max(0.0, dot(normalize(vNormal), viewDir));
    float limb = pow(fresnel, 0.35);
    color *= mix(0.65, 1.25, limb);

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
