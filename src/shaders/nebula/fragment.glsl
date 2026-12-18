#include "./noise.glsl";

uniform float uTime;
uniform float uOpacity;
uniform float uSeed;
uniform int uSteps;
uniform int uOctaves;
uniform mat4 uInvModelMatrix;
uniform vec3 uPrimaryColor;
uniform vec3 uSecondaryColor;
uniform vec3 uAccentColor;

varying vec3 vLocalPos;
varying vec3 vWorldPos;

void main() {
    // Ray in local unit-sphere space (radius = 1.0)
    vec3 localCam = (uInvModelMatrix * vec4(cameraPosition, 1.0)).xyz;
    vec3 rayDir = normalize(vLocalPos - localCam);

    // Ray-sphere intersection (sphere centered at 0, radius 1.0)
    float b = dot(localCam, rayDir);
    float c = dot(localCam, localCam) - 1.0;
    float h = b * b - c;
    if (h < 0.0) discard;

    h = sqrt(h);
    float tNear = max(0.0, -b - h);
    float tFar = -b + h;
    if (tFar <= tNear) discard;

    // Camera-distance-based step scaling
    float camDist = length(localCam);
    int steps = uSteps;
    if (camDist > 12.0) {
        steps = max(12, uSteps / 2);
    }

    float stepSize = (tFar - tNear) / float(steps);
    float t = tNear + stepSize * 0.5;

    vec3 accumColor = vec3(0.0);
    float accumAlpha = 0.0;

    vec3 warmWhite = vec3(1.0, 0.945, 0.863); // #FFF1DC
    vec3 deepViolet = vec3(0.251, 0.188, 0.373); // #40305F

    for (int i = 0; i < 96; i++) {
        if (i >= steps) break;
        vec3 p = localCam + rayDir * t;
        float r = length(p);

        // Smooth spherical falloff
        float falloff = smoothstep(1.0, 0.2, r);
        if (falloff > 0.01) {
            vec3 samplePos = p * 2.1 + vec3(uSeed * 13.7, uSeed * 5.3, uSeed * 9.1);
            float n = warpedFbm(samplePos, uTime, uOctaves);
            float density = smoothstep(0.38, 0.82, n) * falloff;

            if (density > 0.005) {
                // Light scattering & color mixing
                float coreGlow = smoothstep(0.7, 0.0, r);
                vec3 gasColor = mix(deepViolet, uPrimaryColor, smoothstep(0.35, 0.7, n));
                gasColor = mix(gasColor, uSecondaryColor, smoothstep(0.55, 0.85, n));
                gasColor = mix(gasColor, uAccentColor, coreGlow * 0.45);
                gasColor += warmWhite * coreGlow * density * 0.55;

                float stepAlpha = density * stepSize * 0.85;
                accumColor += (1.0 - accumAlpha) * gasColor * stepAlpha * 1.6;
                accumAlpha += (1.0 - accumAlpha) * stepAlpha;

                if (accumAlpha > 0.95) break;
            }
        }
        t += stepSize;
    }

    float finalAlpha = accumAlpha * uOpacity;
    if (finalAlpha < 0.003) discard;

    gl_FragColor = vec4(accumColor * uOpacity, finalAlpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
