import * as THREE from 'three'
import coronaVert from '../shaders/sun/corona.vert'
import coronaFrag from '../shaders/sun/corona.frag'
import type { QualityPreset } from '../galaxy/Nebula'

export default class Sun {
  public readonly group: THREE.Group
  public readonly mesh: THREE.Mesh
  public readonly light: THREE.PointLight

  private readonly scene: THREE.Scene
  private readonly radius = 3.2
  private readonly coronaMat: THREE.ShaderMaterial
  private elapsedTime = 0

  constructor(scene: THREE.Scene, _initialQuality: QualityPreset = 'ultra') {
    this.scene = scene
    this.group = new THREE.Group()

    // Downloaded Sun surface texture
    const loader = new THREE.TextureLoader()
    const sunTexture = loader.load('/assets/textures/sun/sun.jpg')
    sunTexture.colorSpace = THREE.SRGBColorSpace
    const surfaceGeo = new THREE.SphereGeometry(this.radius, 64, 32)
    const surfaceMat = new THREE.MeshBasicMaterial({
      map: sunTexture,
      toneMapped: false,
    })
    this.mesh = new THREE.Mesh(surfaceGeo, surfaceMat)
    // Real Sun axial tilt (~7.25 degrees)
    this.mesh.rotation.z = 0.1265
    this.group.add(this.mesh)

    // Subtle atmospheric corona
    const coronaGeo = new THREE.SphereGeometry(this.radius * 1.42, 48, 24)
    this.coronaMat = new THREE.ShaderMaterial({
      vertexShader: coronaVert,
      fragmentShader: coronaFrag,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.65 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const coronaMesh = new THREE.Mesh(coronaGeo, this.coronaMat)
    this.group.add(coronaMesh)

    // Central PointLight illuminating all 8 planets
    this.light = new THREE.PointLight(0xfff1d6, 5.5, 0, 0.08)
    this.light.position.set(0, 0, 0)
    this.group.add(this.light)

    this.scene.add(this.group)
  }

  private createSunTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext('2d')!

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
    grad.addColorStop(0, '#ff9d2e')
    grad.addColorStop(0.5, '#ffcc66')
    grad.addColorStop(1, '#ff9d2e')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Solar granulation & plasma cells
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * canvas.width
      const y = Math.random() * canvas.height
      const r = 2 + Math.random() * 8
      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(255, 245, 200, 0.14)' : 'rgba(210, 75, 10, 0.16)'
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = THREE.RepeatWrapping
    return texture
  }

  public setQuality(_preset: QualityPreset): void {}
  public setActivityEnabled(_enabled: boolean): void {}
  public setWindEnabled(_enabled: boolean): void {}
  public triggerFlare(): void {}

  public setVisible(visible: boolean): void {
    this.group.visible = visible
  }

  public update(delta: number, _camera: THREE.Camera): void {
    if (!this.group.visible) return
    this.elapsedTime += delta
    this.coronaMat.uniforms.uTime.value = this.elapsedTime
    this.mesh.rotation.y += delta * 0.12
  }

  public resize(): void {}
}
