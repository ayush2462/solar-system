import * as THREE from 'three'
import vertexShader from '../shaders/galaxy/vertex.glsl'
import fragmentShader from '../shaders/galaxy/fragment.glsl'

export default class StarClusters {
  private readonly scene: THREE.Scene
  private readonly group: THREE.Group
  private geometry: THREE.BufferGeometry
  private material: THREE.ShaderMaterial
  private points: THREE.Points
  private elapsedTime = 0

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.group = new THREE.Group()
    this.group.rotation.x = 0.22
    this.group.rotation.z = -0.12
    this.group.visible = false

    this.geometry = new THREE.BufferGeometry()
    this.generateClusters()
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
        uSize: { value: 3.2 },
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

  private generateClusters(): void {
    const clusterCenters = [
      new THREE.Vector3(28, 1.2, 18),
      new THREE.Vector3(-34, -0.8, 26),
      new THREE.Vector3(-24, 1.5, -36),
      new THREE.Vector3(42, -1.0, -28),
      new THREE.Vector3(16, 0.5, -45),
      new THREE.Vector3(-48, 0.4, -8),
    ]

    const starsPerCluster = window.innerWidth < 768 ? 400 : 1200
    const count = clusterCenters.length * starsPerCluster

    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const brightness = new Float32Array(count)
    const randomValues = new Float32Array(count)

    const stellarBlue = new THREE.Color(0x6898e8)
    const warmWhite = new THREE.Color(0xfff1dc)
    const cosmicPink = new THREE.Color(0xd987a4)
    const tempColor = new THREE.Color()

    let idx = 0
    for (const center of clusterCenters) {
      for (let i = 0; i < starsPerCluster; i++) {
        const i3 = idx * 3
        const r = Math.pow(Math.random(), 2.0) * 9.0
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)

        positions[i3] = center.x + r * Math.sin(phi) * Math.cos(theta)
        positions[i3 + 1] = center.y + r * Math.cos(phi) * 0.6
        positions[i3 + 2] = center.z + r * Math.sin(phi) * Math.sin(theta)

        const roll = Math.random()
        if (roll < 0.55) {
          tempColor.copy(stellarBlue)
        } else if (roll < 0.85) {
          tempColor.copy(warmWhite)
        } else {
          tempColor.copy(cosmicPink)
        }

        colors[i3] = tempColor.r
        colors[i3 + 1] = tempColor.g
        colors[i3 + 2] = tempColor.b

        sizes[idx] = 1.0 + Math.random() * 1.8
        brightness[idx] = 0.8 + Math.random() * 1.2
        randomValues[idx] = Math.random()
        idx++
      }
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    this.geometry.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1))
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
