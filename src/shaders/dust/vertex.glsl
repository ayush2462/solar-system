uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform float uOpacity;

attribute float aSize;
attribute float aAlpha;
attribute float aRandom;

varying vec3 vColor;
varying float vAlpha;

void main() {
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    gl_Position = projectedPosition;

    float distanceToCamera = max(1.0, -viewPosition.z);
    float perspective = clamp(180.0 / distanceToCamera, 0.35, 3.0);

    gl_PointSize = uSize * aSize * perspective * uPixelRatio;
    gl_PointSize = clamp(gl_PointSize, 2.0, 48.0 * uPixelRatio);

    float drift = sin(uTime * 0.2 + aRandom * 50.0) * 0.05 + 0.95;
    vAlpha = aAlpha * drift * uOpacity;
    vColor = color;
}
