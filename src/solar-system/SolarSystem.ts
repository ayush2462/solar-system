import * as THREE from 'three'
import { PLANETS } from '../data/planets'

interface PlanetInstance {
  orbitGroup: THREE.Group
  orbitMat: THREE.LineBasicMaterial
  mesh: THREE.Mesh
  orbitSpeed: number
  rotationSpeed: number
  formed: number
}

export default class SolarSystem {
  public readonly group: THREE.Group
  private readonly scene: THREE.Scene
  private readonly planets: PlanetInstance[] = []
  private formationProgress = 0
  private isForming = false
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

      // Crisp orbital trajectory line visible from any angle
      const segments = 160
      const orbitPoints: THREE.Vector3[] = []
      for (let s = 0; s < segments; s++) {
        const theta = (s / segments) * Math.PI * 2
        orbitPoints.push(new THREE.Vector3(Math.cos(theta) * cfg.distance, 0, Math.sin(theta) * cfg.distance))
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints)
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x9bc4ff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
      const orbitRing = new THREE.LineLoop(orbitGeo, orbitMat)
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
      mesh.scale.setScalar(0.001)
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
        orbitMat,
        mesh,
        orbitSpeed: cfg.orbitSpeed,
        rotationSpeed: cfg.rotationSpeed,
        formed: 0,
      })
    }
  }

  public getPlanetMeshes(): THREE.Mesh[] {
    return this.planets.map((p) => p.mesh)
  }

  public getPlanetByName(name: string): THREE.Mesh | undefined {
    return this.planets.find((p) => p.mesh.userData.planetName === name)?.mesh
  }

  public startFormation(): void {
    this.isForming = true
    this.formationProgress = 0
    for (const p of this.planets) {
      p.formed = 0
      p.mesh.scale.setScalar(0.001)
      p.orbitMat.opacity = 0
    }
  }

  public setVisible(visible: boolean): void {
    this.group.visible = visible
  }

  public update(delta: number): void {
    if (!this.group.visible) return

    if (this.isForming) {
      this.formationProgress += delta * 1.8 // ~0.55s per planet
      for (let i = 0; i < this.planets.length; i++) {
        const p = this.planets[i]
        const localT = THREE.MathUtils.clamp(this.formationProgress - i * 0.75, 0, 1)
        const eased = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2
        p.formed = eased
        p.mesh.scale.setScalar(Math.max(0.001, eased))
        p.orbitMat.opacity = eased * 0.42
      }
      if (this.formationProgress >= this.planets.length * 0.75 + 1.0) {
        this.isForming = false
      }
    }

    for (const p of this.planets) {
      p.orbitGroup.rotation.y += delta * p.orbitSpeed
      p.mesh.rotation.y += delta * p.rotationSpeed
    }
  }
}
