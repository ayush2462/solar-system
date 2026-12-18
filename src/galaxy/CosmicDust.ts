import * as THREE from 'three'
import vertexShader from '../shaders/dust/vertex.glsl'
import fragmentShader from '../shaders/dust/fragment.glsl'

export default class CosmicDust {
  private readonly scene: THREE.Scene
  private readonly group: THREE.Group
  private geometry: THREE.BufferGeometry
  private material: THREE.ShaderMaterial
  private points: THREE.Points
  private elapsedTime = 0

  private readonly parameters = {
    count: 25000,
    mobileCount: 8000,
    radius: 115,
    arms: 4,
    armSpin: 3.8,
    barAngle: 0.45,
    size: 16.0,
  }

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.group = new THREE.Group()
    this.group.rotation.x = 0.22
    this.group.rotation.z = -0.12
    this.group.visible = false

    this.geometry = new THREE.BufferGeometry()
    this.generateDust()
    this.material = this.createMaterial()
    this.points = new THREE.Points(this.geometry, this.material)
    this.points.frustumCulled = false

    this.group.add(this.points)
    this.scene.add(this.group)
  }

  private createMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uSize: { value: this.parameters.size },
        uOpacity: { value: 0 },
      },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.NormalBlending,
    })
  }

  private generateDust(): void {
    const isMobile = window.innerWidth < 768
    const count = isMobile ? this.parameters.mobileCount : this.parameters.count

    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const alphas = new Float32Array(count)
    const randomValues = new Float32Array(count)

    const dustBrown = new THREE.Color(0x38272a)
    const darkNebula = new THREE.Color(0x09060a)
    const tempColor = new THREE.Color()

    const { radius: maxRadius, arms, armSpin, barAngle } = this.parameters

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const rNorm = Math.pow(Math.random(), 1.2)
      const r = 10.0 + rNorm * (maxRadius - 10.0)

      const armIndex = i % arms
      const baseArmAngle = (armIndex / arms) * Math.PI * 2 + barAngle
      const spinAngle = Math.log(1.0 + r * 0.12) * armSpin
      // Positioned along the inner concave edge of spiral arms
      const offset = -0.11 + (Math.random() - 0.5) * 0.18
      const angle = baseArmAngle + spinAngle + offset

      positions[i3] = Math.cos(angle) * r
      positions[i3 + 1] = (Math.random() - 0.5) * (1.2 + (1.0 - rNorm) * 1.8)
      positions[i3 + 2] = Math.sin(angle) * r

      tempColor.copy(dustBrown).lerp(darkNebula, Math.random() * 0.65)
      colors[i3] = tempColor.r
      colors[i3 + 1] = tempColor.g
      colors[i3 + 2] = tempColor.b

      sizes[i] = 0.7 + Math.random() * 1.5
      alphas[i] = 0.18 + Math.random() * 0.25
      randomValues[i] = Math.random()
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    this.geometry.setAttribute('aRandom', new THREE.BufferAttribute(randomValues, 1))
  }

  public setOpacity(opacity: number): void {
    const clamped = THREE.MathUtils.clamp(opacity, 0, 1)
    this.material.uniforms.uOpacity.value = clamped
    this.group.visible = clamped > 0.01
  }

  public update(delta: number): void {
    if (!this.group.visible) return
    this.elapsedTime += delta
    this.material.uniforms.uTime.value = this.elapsedTime
    this.group.rotation.y += delta * 0.015
  }

  public resize(): void {
    this.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2)
  }

  public dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
    this.scene.remove(this.group)
  }
}
