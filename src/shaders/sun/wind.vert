uniform float uTime;
uniform float uPixelRatio;
uniform float uSpeed;

attribute vec3 aDirection;
attribute float aSpeed;
attribute float aOffset;
attribute float aSize;

varying float vAlpha;

void main() {
    float life = fract(uTime * uSpeed * aSpeed + aOffset);
    vec3 pos = aDirection * (3.2 + life * 26.0);

    vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;

    float dist = max(1.0, -viewPosition.z);
    gl_PointSize = aSize * (60.0 / dist) * uPixelRatio;
    gl_PointSize = clamp(gl_PointSize, 1.0, 10.0 * uPixelRatio);

    vAlpha = sin(life * 3.14159265) * 0.75;
}
