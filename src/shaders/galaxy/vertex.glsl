uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform float uOpacity;

attribute float aSize;
attribute float aBrightness;
attribute float aRandom;

varying vec3 vColor;
varying float vBrightness;

void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    gl_Position = projectedPosition;

    float distanceToCamera = max(1.0, -viewPosition.z);
    float perspective = clamp(180.0 / distanceToCamera, 0.35, 3.0);

    gl_PointSize = uSize * aSize * perspective * uPixelRatio;
    gl_PointSize = clamp(gl_PointSize, 1.0, 24.0 * uPixelRatio);

    float twinkle = sin(uTime * 0.6 + aRandom * 100.0) * 0.06 + 0.94;
    vBrightness = aBrightness * twinkle * uOpacity;
    vColor = color;
}
