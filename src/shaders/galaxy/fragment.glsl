varying vec3 vColor;
varying float vBrightness;

void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);

    if (dist > 0.5) {
        discard;
    }

    float core = exp(-dist * dist * 65.0);
    float glow = exp(-dist * dist * 12.0);
    float intensity = core + glow * 0.4;

    vec3 finalColor = vColor * vBrightness * intensity;

    gl_FragColor = vec4(finalColor, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}
