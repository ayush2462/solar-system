import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import type { QualityPreset } from '../galaxy/Nebula'

export default class PostProcessing {
  private readonly composer: EffectComposer
  private readonly bloomPass: UnrealBloomPass

  constructor(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera
  ) {
    this.composer = new EffectComposer(renderer)
    this.composer.addPass(new RenderPass(scene, camera))

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.55, // strength
      0.65, // radius
      0.78  // threshold (selective bloom for bright Sun/stars)
    )
    this.composer.addPass(this.bloomPass)
    this.composer.addPass(new OutputPass())
  }

  public setQuality(preset: QualityPreset): void {
    switch (preset) {
      case 'low':
        this.bloomPass.strength = 0.35
        this.bloomPass.radius = 0.4
        break
      case 'medium':
        this.bloomPass.strength = 0.5
        this.bloomPass.radius = 0.55
        break
      case 'high':
      case 'ultra':
        this.bloomPass.strength = 0.65
        this.bloomPass.radius = 0.7
        break
    }
  }

  public render(): void {
    this.composer.render()
  }

  public resize(width: number, height: number, pixelRatio: number): void {
    this.composer.setSize(width, height)
    this.composer.setPixelRatio(pixelRatio)
    this.bloomPass.resolution.set(width, height)
  }

  public dispose(): void {
    this.composer.dispose()
  }
}
