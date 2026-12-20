import * as THREE from 'three'

/**
 * Creates a subtle additive Fresnel atmospheric rim glow mesh for a planet.
 */
export function createAtmosphereMesh(radius: number, colorHex: number, intensity = 0.55): THREE.Mesh {
  const geo = new THREE.SphereGeometry(radius * 1.045, 32, 24)
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = 1.0 - max(0.0, dot(vNormal, vViewDir));
        float glow = pow(rim, 3.2) * uIntensity;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  })
  return new THREE.Mesh(geo, mat)
}
