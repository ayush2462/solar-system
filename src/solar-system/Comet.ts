import * as THREE from 'three'

/**
 * A periodic comet on an elongated elliptical orbit with a glowing coma and
 * a dust/ion tail that always points away from the Sun (solar wind).
 */
export class Comet {
  public readonly group = new THREE.Group()
  private readonly nucleus: THREE.Mesh
  private readonly tail: THREE.Mesh
  private angle = 0.8
  private readonly semiMajorAxis = 30
  private readonly eccentricity = 0.68
  private readonly inclination = 0.28
  private readonly orbitSpeed = 0.18

  constructor() {
    const nucleusGeo = new THREE.SphereGeometry(0.22, 16, 12)
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0xdbeeff,
      emissive: 0x4aa8ff,
      emissiveIntensity: 0.8,
      roughness: 0.6,
    })
    this.nucleus = new THREE.Mesh(nucleusGeo, nucleusMat)
    this.group.add(this.nucleus)

    // Cone tail pointing along +Z locally, rotated each frame to face away from Sun
    const tailGeo = new THREE.ConeGeometry(0.45, 4.5, 16, 1, true)
    tailGeo.translate(0, 2.25, 0)
    tailGeo.rotateX(Math.PI / 2)
    const tailMat = new THREE.MeshBasicMaterial({
      color: 0x7fd4ff,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    this.tail = new THREE.Mesh(tailGeo, tailMat)
    this.group.add(this.tail)
  }

  public update(delta: number): void {
    const a = this.semiMajorAxis
    const e = this.eccentricity
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(this.angle))
    const keplerFactor = Math.pow(a / r, 2)
    this.angle += delta * this.orbitSpeed * keplerFactor

    const x = r * Math.cos(this.angle)
    const z = r * Math.sin(this.angle)
    const y = z * Math.sin(this.inclination)
    const zTilted = z * Math.cos(this.inclination)

    this.group.position.set(x, y, zTilted)

    // Solar wind pushes the tail directly away from the Sun at (0, 0, 0)
    const awayFromSun = this.group.position.clone().normalize()
    const target = this.group.position.clone().add(awayFromSun)
    this.tail.lookAt(target)

    // Tail grows brighter and longer near perihelion
    const proximity = THREE.MathUtils.clamp(12 / Math.max(r, 4), 0.3, 1.5)
    this.tail.scale.set(1, 1, proximity)
  }
}
