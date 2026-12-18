varying vec3 vColor;
varying float vAlpha;

void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);

    if (dist > 0.5) {
        discard;
    }

    float softEdge = exp(-dist * dist * 10.0) * smoothstep(0.5, 0.15, dist);
    float alpha = softEdge * vAlpha;

    if (alpha < 0.004) {
        discard;
    }

    gl_FragColor = vec4(vColor, alpha);
}
