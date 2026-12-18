import * as THREE from 'three'
import vertexShader from '../shaders/nebula/vertex.glsl'
import fragmentShader from '../shaders/nebula/fragment.glsl'

export type QualityPreset = 'low' | 'medium' | 'high' | 'ultra'

export interface QualityConfig {
  steps: number
  octaves: number
  visibleRegions: number
  resolutionScale: number
}

export const QUALITY_PRESETS: Record<QualityPreset, QualityConfig> = {
  low: { steps: 12, octaves: 2, visibleRegions: 2, resolutionScale: 0.5 },
  medium: { steps: 16, octaves: 2, visibleRegions: 3, resolutionScale: 0.75 },
  high: { steps: 24, octaves: 3, visibleRegions: 4, resolutionScale: 0.85 },
  ultra: { steps: 32, octaves: 3, visibleRegions: 5, resolutionScale: 1.0 },
}

interface NebulaRegion {
  position: THREE.Vector3
  scale: THREE.Vector3
  primary: number
  secondary: number
  accent: number
  seed: number
}

export default class Nebula {
  private readonly scene: THREE.Scene
  private readonly group: THREE.Group
  private readonly geometry: THREE.SphereGeometry
  private readonly meshes: THREE.Mesh[] = []
  private readonly materials: THREE.ShaderMaterial[] = []
  private visibleCount = 4
  private elapsedTime = 0

  constructor(scene: THREE.Scene, initialQuality: QualityPreset = 'medium') {
    this.scene = scene
    this.group = new THREE.Group()
    this.group.rotation.x = 0.22
    this.group.rotation.z = -0.12
    this.group.visible = false

    this.geometry = new THREE.SphereGeometry(1, 32, 32)

    const regions: NebulaRegion[] = [
      { position: new THREE.Vector3(28, 1.2, 18), scale: new THREE.Vector3(16, 8, 14), primary: 0xc94c65, secondary: 0xd987a4, accent: 0x6898e8, seed: 1.1 },
      { position: new THREE.Vector3(-34, -0.8, 26), scale: new THREE.Vector3(18, 9, 15), primary: 0x45b8b0, secondary: 0xc94c65, accent: 0xfff1dc, seed: 2.7 },
      { position: new THREE.Vector3(-24, 1.5, -36), scale: new THREE.Vector3(15, 7, 15), primary: 0x6898e8, secondary: 0x45b8b0, accent: 0xd987a4, seed: 4.3 },
      { position: new THREE.Vector3(42, -1.0, -28), scale: new THREE.Vector3(20, 8, 16), primary: 0xd987a4, secondary: 0x40305f, accent: 0x6898e8, seed: 6.8 },
      { position: new THREE.Vector3(16, 0.5, -45), scale: new THREE.Vector3(14, 7, 14), primary: 0xc94c65, secondary: 0x40305f, accent: 0xfff1dc, seed: 8.2 },
      { position: new THREE.Vector3(-48, 0.4, -8), scale: new THREE.Vector3(17, 8, 15), primary: 0x6898e8, secondary: 0xd987a4, accent: 0x45b8b0, seed: 10.5 },
      { position: new THREE.Vector3(56, 1.0, 12), scale: new THREE.Vector3(19, 8, 16), primary: 0x45b8b0, secondary: 0x6898e8, accent: 0xfff1dc, seed: 12.1 },
      { position: new THREE.Vector3(-12, -1.2, 54), scale: new THREE.Vector3(16, 7, 15), primary: 0xd987a4, secondary: 0xc94c65, accent: 0x6898e8, seed: 14.4 },
      { position: new THREE.Vector3(64, -0.6, -42), scale: new THREE.Vector3(22, 9, 18), primary: 0x40305f, secondary: 0xc94c65, accent: 0xd987a4, seed: 16.9 },
      { position: new THREE.Vector3(-62, 1.1, 38), scale: new THREE.Vector3(20, 8, 17), primary: 0x6898e8, secondary: 0x45b8b0, accent: 0xfff1dc, seed: 19.3 },
    ]

    const config = QUALITY_PRESETS[initialQuality]

    for (const region of regions) {
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uSeed: { value: region.seed },
          uSteps: { value: config.steps },
          uOctaves: { value: config.octaves },
          uInvModelMatrix: { value: new THREE.Matrix4() },
          uPrimaryColor: { value: new THREE.Color(region.primary) },
          uSecondaryColor: { value: new THREE.Color(region.secondary) },
          uAccentColor: { value: new THREE.Color(region.accent) },
        },
        transparent: true,
        depthWrite: false,
        depthTest: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })

      const mesh = new THREE.Mesh(this.geometry, material)
      mesh.position.copy(region.position)
      mesh.scale.copy(region.scale)
      mesh.frustumCulled = false

      this.meshes.push(mesh)
      this.materials.push(material)
      this.group.add(mesh)
    }

    this.setQuality(initialQuality)
    this.scene.add(this.group)
  }

  public setQuality(preset: QualityPreset): void {
    const config = QUALITY_PRESETS[preset]
    this.visibleCount = config.visibleRegions

    for (let i = 0; i < this.meshes.length; i++) {
      this.meshes[i].visible = i < this.visibleCount
      this.materials[i].uniforms.uSteps.value = config.steps
      this.materials[i].uniforms.uOctaves.value = config.octaves
    }
  }

  public setOpacity(opacity: number): void {
    const clamped = THREE.MathUtils.clamp(opacity, 0, 1)
    for (const mat of this.materials) {
      mat.uniforms.uOpacity.value = clamped
    }
    this.group.visible = clamped > 0.01
  }

  public update(delta: number): void {
    if (!this.group.visible) return
    this.elapsedTime += delta
    this.group.rotation.y += delta * 0.015
    this.group.updateMatrixWorld(true)
    for (let i = 0; i < this.materials.length; i++) {
      this.materials[i].uniforms.uTime.value = this.elapsedTime
      this.materials[i].uniforms.uInvModelMatrix.value.copy(this.meshes[i].matrixWorld).invert()
    }
  }

  public dispose(): void {
    this.geometry.dispose()
    for (const mat of this.materials) {
      mat.dispose()
    }
    this.scene.remove(this.group)
  }
}
