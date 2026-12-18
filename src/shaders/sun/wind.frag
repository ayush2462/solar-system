varying float vAlpha;

void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float soft = exp(-d * d * 18.0);
    vec3 windColor = vec3(1.0, 0.75, 0.35);

    gl_FragColor = vec4(windColor * soft * vAlpha, soft * vAlpha);
}
