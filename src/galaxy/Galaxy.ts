import * as THREE from 'three'
import vertexShader from '../shaders/galaxy/vertex.glsl'
import fragmentShader from '../shaders/galaxy/fragment.glsl'

export default class Galaxy {
  private readonly scene: THREE.Scene
  private readonly group: THREE.Group
  private geometry: THREE.BufferGeometry
  private material: THREE.ShaderMaterial
  private points: THREE.Points
  private elapsedTime = 0

  private readonly parameters = {
    count: 600000,
    mobileCount: 150000,
    radius: 120,
    arms: 4,
    armSpin: 3.8,
    barLength: 22,
    barWidth: 7,
    barAngle: 0.45, // ~25 degrees
    bulgeRadius: 12,
    rotationSpeed: 0.015,
    size: 2.2,
  }

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.group = new THREE.Group()
    // Tilt the Milky Way slightly for a cinematic 3D perspective
    this.group.rotation.x = 0.22
    this.group.rotation.z = -0.12

    this.geometry = new THREE.BufferGeometry()
    this.generateGalaxy()
    this.material = this.createMaterial()
    this.points = new THREE.Points(this.geometry, this.material)
    this.points.frustumCulled = false

    this.group.add(this.points)
    this.group.visible = false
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
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  }

  private gaussianRandom(): number {
    let u = 0
    let v = 0
    while (u === 0) u = Math.random()
    while (v === 0) v = Math.random()
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  }

  private generateGalaxy(): void {
    const isMobile = window.innerWidth < 768
    const count = isMobile ? this.parameters.mobileCount : this.parameters.count

    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const brightness = new Float32Array(count)
    const randomValues = new Float32Array(count)

    const colorCore = new THREE.Color(0xfff4d6)
    const colorBulge = new THREE.Color(0xffcc88)
    const colorBar = new THREE.Color(0xffd699)
    const colorArmInner = new THREE.Color(0xffe0b2)
    const colorArmOuter = new THREE.Color(0x88b4ff)
    const colorStarForming = new THREE.Color(0x55aaff)
    const colorDust = new THREE.Color(0x2a140c)
    const tempColor = new THREE.Color()

    const {
      radius: maxRadius,
      arms,
      armSpin,
      barLength,
      barWidth,
      barAngle,
      bulgeRadius,
    } = this.parameters

    const cosBar = Math.cos(barAngle)
    const sinBar = Math.sin(barAngle)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const regionRoll = Math.random()

      let x = 0
      let y = 0
      let z = 0
      let pSize = 1.0
      let pBright = 1.0

      if (regionRoll < 0.16) {
        // 1. Luminous central galactic bulge (3D spheroid)
        const r = Math.pow(Math.random(), 1.8) * bulgeRadius
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)

        x = r * Math.sin(phi) * Math.cos(theta)
        y = r * Math.cos(phi) * 0.55 // slightly flattened
        z = r * Math.sin(phi) * Math.sin(theta)

        const coreFactor = 1.0 - r / bulgeRadius
        tempColor.copy(colorBulge).lerp(colorCore, coreFactor * 0.85)
        pSize = 0.9 + coreFactor * 1.4
        pBright = 0.65 + coreFactor * 1.35
      } else if (regionRoll < 0.28) {
        // 2. Central elongated bar
        const along = (Math.random() - 0.5) * 2.0 * barLength
        const across = this.gaussianRandom() * barWidth * 0.45
        const height = this.gaussianRandom() * 2.2

        x = along * cosBar - across * sinBar
        z = along * sinBar + across * cosBar
        y = height

        const distRatio = Math.min(1.0, Math.abs(along) / barLength)
        tempColor.copy(colorCore).lerp(colorBar, distRatio)
        pSize = 0.8 + (1.0 - distRatio) * 0.9
        pBright = 0.55 + (1.0 - distRatio) * 0.8
      } else {
        // 3. Irregular spiral arms + star-forming regions + dust lanes
        const rNorm = Math.pow(Math.random(), 1.35)
        const r = 8.0 + rNorm * (maxRadius - 8.0)

        const armIndex = i % arms
        const baseArmAngle = (armIndex / arms) * Math.PI * 2 + barAngle

        // Logarithmic-like spiral with irregular wobble
        const wobble = Math.sin(r * 0.14 + armIndex * 2.1) * 0.22
        const spinAngle = Math.log(1.0 + r * 0.12) * armSpin + wobble

        // Spread widens with radius; occasional spurs/feathers
        const isSpur = Math.random() < 0.14
        const spreadAngle = isSpur
          ? this.gaussianRandom() * 0.45
          : this.gaussianRandom() * (0.12 + rNorm * 0.24)

        const angle = baseArmAngle + spinAngle + spreadAngle

        x = Math.cos(angle) * r
        z = Math.sin(angle) * r

        // 3D galactic thickness: thicker near center, thinner in outer disk
        const diskThickness = 1.1 + (1.0 - rNorm) * 2.8
        y = this.gaussianRandom() * diskThickness * 0.45

        // Dust lane check: inner concave edge of spiral arms
        const isDustLane = !isSpur && spreadAngle < -0.05 && spreadAngle > -0.18 && rNorm < 0.82
        // Blue star-forming regions: clustered along outer/ridge of spiral arms
        const isStarForming = !isDustLane && Math.random() < 0.08 && rNorm > 0.12

        if (isDustLane && Math.random() < 0.72) {
          // Dark interstellar dust lane (very dim warm-brown)
          tempColor.copy(colorDust)
          pSize = 1.4 + Math.random() * 1.2
          pBright = 0.08 + Math.random() * 0.08
        } else if (isStarForming) {
          // Bright blue OB associations / H-II regions
          tempColor.copy(colorStarForming)
          pSize = 1.5 + Math.random() * 1.8
          pBright = 0.9 + Math.random() * 0.9
        } else {
          tempColor.copy(colorArmInner).lerp(colorArmOuter, Math.min(1.0, rNorm * 1.15))
          pSize = 0.6 + Math.random() * 1.1
          pBright = (0.35 + Math.random() * 0.65) * (1.0 - rNorm * 0.35)
        }
      }

      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z

      colors[i3] = tempColor.r
      colors[i3 + 1] = tempColor.g
      colors[i3 + 2] = tempColor.b

      sizes[i] = pSize
      brightness[i] = pBright
      randomValues[i] = Math.random()
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    this.geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1))
    this.geometry.setAttribute('aRandom', new THREE.BufferAttribute(randomValues, 1))
  }

  public setVisible(visible: boolean): void {
    this.group.visible = visible
  }

  public setOpacity(opacity: number): void {
    this.material.uniforms.uOpacity.value = THREE.MathUtils.clamp(opacity, 0, 1)
    this.group.visible = opacity > 0.01
  }

  public update(delta: number): void {
    if (!this.group.visible) return
    this.elapsedTime += delta
    this.material.uniforms.uTime.value = this.elapsedTime
    this.group.rotation.y += delta * this.parameters.rotationSpeed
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
