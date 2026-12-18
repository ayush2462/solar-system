import * as THREE from 'three'

import vertexShader from '../shaders/stars/vertex.glsl'
import fragmentShader from '../shaders/stars/fragment.glsl'

export default class StarField {

  private geometry: THREE.BufferGeometry

  private material: THREE.ShaderMaterial

  private stars: THREE.Points

  private elapsedTime = 0

  private readonly scene: THREE.Scene

  private readonly parameters = {
    count: 200000,
    minimumRadius: 200,
    maximumRadius: 900,
    size: 2.5,
  }

  constructor(scene: THREE.Scene) {

    this.scene = scene

    this.geometry = new THREE.BufferGeometry()

    this.material = this.createMaterial()

    this.generateStars()

    this.stars = new THREE.Points(
      this.geometry,
      this.material
    )

    this.stars.frustumCulled = false

    this.scene.add(this.stars)
  }

  // =====================================
  // CREATE SHADER MATERIAL
  // =====================================

  private createMaterial(): THREE.ShaderMaterial {

    return new THREE.ShaderMaterial({

      vertexShader,

      fragmentShader,

      uniforms: {

        uTime: {
          value: 0,
        },

        uPixelRatio: {
          value: Math.min(
            window.devicePixelRatio,
            2
          ),
        },

        uSize: {
          value: this.parameters.size,
        },
      },

      vertexColors: true,

      transparent: true,

      depthWrite: false,

      depthTest: true,

      blending: THREE.AdditiveBlending,

      toneMapped: false,
    })
  }

  // =====================================
  // GENERATE STARS
  // =====================================

  private generateStars(): void {

    const isMobile = window.innerWidth < 768

    const count = isMobile
      ? 50000
      : this.parameters.count

    const positions = new Float32Array(count * 3)

    const colors = new Float32Array(count * 3)

    const sizes = new Float32Array(count)

    const brightness = new Float32Array(count)

    const randomValues = new Float32Array(count)

    const color = new THREE.Color()

    for (let i = 0; i < count; i++) {

      const index = i * 3

      // Random distance

      const radius =
        this.parameters.minimumRadius +
        Math.random() *
        (
          this.parameters.maximumRadius -
          this.parameters.minimumRadius
        )

      // Spherical distribution

      const theta =
        Math.random() * Math.PI * 2

      const phi =
        Math.acos(2 * Math.random() - 1)

      positions[index] =
        radius *
        Math.sin(phi) *
        Math.cos(theta)

      positions[index + 1] =
        radius *
        Math.sin(phi) *
        Math.sin(theta)

      positions[index + 2] =
        radius *
        Math.cos(phi)

      // Star color

      const temperature = Math.random()

      if (temperature < 0.08) {

        color.set('#9bbcff')

      } else if (temperature < 0.25) {

        color.set('#c8dcff')

      } else if (temperature < 0.65) {

        color.set('#ffffff')

      } else if (temperature < 0.85) {

        color.set('#fff1d6')

      } else if (temperature < 0.96) {

        color.set('#ffd0a0')

      } else {

        color.set('#ff9a76')
      }

      colors[index] = color.r

      colors[index + 1] = color.g

      colors[index + 2] = color.b

      // Star sizes

      const sizeRandom = Math.random()

      if (sizeRandom < 0.93) {

        sizes[i] =
          0.25 + Math.random() * 0.45

      } else if (sizeRandom < 0.995) {

        sizes[i] =
          0.7 + Math.random() * 0.8

      } else {

        sizes[i] =
          1.5 + Math.random() * 1.5
      }

      // Star brightness

      brightness[i] =
        0.03 + Math.pow(Math.random(), 5) * 0.97

      randomValues[i] = Math.random()
    }

    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    )

    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    )

    this.geometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(sizes, 1)
    )

    this.geometry.setAttribute(
      'aBrightness',
      new THREE.BufferAttribute(brightness, 1)
    )

    this.geometry.setAttribute(
      'aRandom',
      new THREE.BufferAttribute(randomValues, 1)
    )
  }

  // =====================================
  // UPDATE ANIMATION
  // =====================================

  public update(delta: number): void {

    this.elapsedTime += delta

    this.material.uniforms.uTime.value =
      this.elapsedTime
  }

  // =====================================
  // HANDLE RESIZE
  // =====================================

  public resize(): void {

    this.material.uniforms.uPixelRatio.value =
      Math.min(window.devicePixelRatio, 2)
  }

  // =====================================
  // CHANGE VISIBILITY
  // =====================================

  public setVisible(visible: boolean): void {

    this.stars.visible = visible
  }

  // =====================================
  // REMOVE RESOURCES
  // =====================================

  public dispose(): void {

    this.scene.remove(this.stars)

    this.geometry.dispose()

    this.material.dispose()
  }
}