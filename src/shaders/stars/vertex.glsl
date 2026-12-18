uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;

attribute float aSize;
attribute float aBrightness;
attribute float aRandom;

varying vec3 vColor;
varying float vBrightness;

void main(){
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;
    gl_Position = projectedPosition;

    float distanceToCamera = max(1.0, -viewPosition.z);

    float perspective = clamp(400.0 / distanceToCamera, 0.5, 2.0);

    gl_PointSize= uSize * aSize * perspective *uPixelRatio;
    gl_PointSize= clamp(gl_PointSize, 1.0,12.0* uPixelRatio);

    float variation= sin(uTime * 0.35 + aRandom*100.0);

    vBrightness = aBrightness * (0.98 + variation * 0.02);

    vColor = color;

}