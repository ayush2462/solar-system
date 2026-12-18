import * as THREE from 'three'
import { PLANETS } from '../data/planets'

interface PlanetInstance {
  orbitGroup: THREE.Group
  mesh: THREE.Mesh
  orbitSpeed: number
  rotationSpeed: number
}

export default class SolarSystem {
  public readonly group: THREE.Group
  private readonly scene: THREE.Scene
  private readonly planets: PlanetInstance[] = []
  private readonly textureLoader = new THREE.TextureLoader()

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.group = new THREE.Group()
    this.group.visible = false

    this.buildPlanets()
    this.scene.add(this.group)
  }

  private loadTexture(path: string): THREE.Texture {
    const texture = this.textureLoader.load(path)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  private buildPlanets(): void {
    for (let i = 0; i < PLANETS.length; i++) {
      const cfg = PLANETS[i]

      // Orbit path ring
      const orbitGeo = new THREE.RingGeometry(cfg.distance - 0.035, cfg.distance + 0.035, 128)
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat)
      orbitRing.rotation.x = -Math.PI / 2
      this.group.add(orbitRing)

      // Planet pivot group
      const orbitGroup = new THREE.Group()
      orbitGroup.rotation.y = (i / PLANETS.length) * Math.PI * 2

      const geo = new THREE.SphereGeometry(cfg.radius, 48, 32)
      const mat = new THREE.MeshStandardMaterial({
        map: this.loadTexture(cfg.texturePath),
        roughness: 0.78,
        metalness: 0.05,
      })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(cfg.distance, 0, 0)
      mesh.rotation.z = cfg.tilt
      mesh.userData.planetName = cfg.name
      mesh.userData.planetRadius = cfg.radius
      mesh.userData.planetConfig = cfg
      orbitGroup.add(mesh)

      // Saturn's rings
      if (cfg.hasRings && cfg.ringInner && cfg.ringOuter && cfg.ringTexturePath) {
        const ringGeo = new THREE.RingGeometry(cfg.ringInner, cfg.ringOuter, 64)
        const ringMat = new THREE.MeshStandardMaterial({
          map: this.loadTexture(cfg.ringTexturePath),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          roughness: 0.8,
          depthWrite: false,
        })
        const ringMesh = new THREE.Mesh(ringGeo, ringMat)
        ringMesh.rotation.x = Math.PI / 2
        mesh.add(ringMesh)
      }

      this.group.add(orbitGroup)
      this.planets.push({
        orbitGroup,
        mesh,
        orbitSpeed: cfg.orbitSpeed,
        rotationSpeed: cfg.rotationSpeed,
      })
    }
  }

  public getPlanetMeshes(): THREE.Mesh[] {
    return this.planets.map((p) => p.mesh)
  }

  public setVisible(visible: boolean): void {
    this.group.visible = visible
  }

  public update(delta: number): void {
    if (!this.group.visible) return
    for (const p of this.planets) {
      p.orbitGroup.rotation.y += delta * p.orbitSpeed
      p.mesh.rotation.y += delta * p.rotationSpeed
    }
  }
}
