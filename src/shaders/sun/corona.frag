#include "../nebula/noise.glsl";

uniform float uTime;
uniform float uOpacity;

varying vec3 vNormal;
varying vec3 vLocalPos;
varying vec3 vWorldPos;

void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float rim = 1.0 - max(0.0, dot(normalize(vNormal), -viewDir));
    float glow = pow(rim, 2.8);

    vec3 dir = normalize(vLocalPos);
    float streamers = fbm(dir * 5.0 - vec3(uTime * 0.25), 3);
    float intensity = glow * (0.55 + streamers * 0.85) * uOpacity;

    vec3 coronaColor = mix(vec3(1.0, 0.38, 0.05), vec3(1.0, 0.85, 0.55), glow);

    gl_FragColor = vec4(coronaColor * intensity, intensity);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
