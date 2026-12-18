varying vec3 vColor;
varying float vBrightness;

void main() {

    vec2 uv = gl_PointCoord - vec2(0.5);

    float distanceFromCenter = length(uv);

    if (distanceFromCenter > 0.5) {
        discard;
    }

    float core = exp(
        -distanceFromCenter *
        distanceFromCenter * 70.0
    );

    float glow = exp(
        -distanceFromCenter *
        distanceFromCenter * 14.0
    );

    float intensity =
        core + glow * 0.35;

    vec3 finalColor =
        vColor * vBrightness * intensity;

    gl_FragColor = vec4(
        finalColor,
        1.0
    );

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}