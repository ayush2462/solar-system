import * as THREE from 'three'
import { PLANETS, type PlanetConfig } from '../data/planets'
import {
  advanceTrueAnomaly,
  computeOrbitPosition as computeKeplerOrbitPosition,
} from '../physics/OrbitalMotion'
import { Comet } from './Comet'
import { createAtmosphereMesh } from '../effects/Atmosphere'

const ORBIT_SEGMENTS = 180

export interface SatelliteConfig {
  name: string
  type: string
  operator: string
  orbitRegion: string
  speed: string
  launchYear: string
  description: string
}

interface MoonSpec {
  name: string
  radius: number
  distance: number
  speed: number
  color: number
  inclination: number
}

const PLANET_MOONS: Record<string, MoonSpec[]> = {
  Earth: [{ name: 'Moon', radius: 0.18, distance: 1.45, speed: 1.35, color: 0xd0d0d0, inclination: 0.09 }],
  Mars: [
    { name: 'Phobos', radius: 0.07, distance: 0.9, speed: 2.2, color: 0x9c8f84, inclination: 0.04 },
    { name: 'Deimos', radius: 0.05, distance: 1.25, speed: 1.4, color: 0xb0a396, inclination: 0.06 },
  ],
  Jupiter: [
    { name: 'Io', radius: 0.14, distance: 2.55, speed: 1.9, color: 0xe6c86e, inclination: 0.02 },
    { name: 'Europa', radius: 0.12, distance: 3.0, speed: 1.5, color: 0xd9d2c5, inclination: 0.03 },
    { name: 'Ganymede', radius: 0.19, distance: 3.55, speed: 1.1, color: 0xa69c8e, inclination: 0.02 },
    { name: 'Callisto', radius: 0.17, distance: 4.15, speed: 0.8, color: 0x7c756d, inclination: 0.04 },
  ],
  Saturn: [
    { name: 'Enceladus', radius: 0.09, distance: 3.7, speed: 1.6, color: 0xf0f4f8, inclination: 0.02 },
    { name: 'Titan', radius: 0.2, distance: 4.4, speed: 0.95, color: 0xe0a95b, inclination: 0.05 },
  ],
  Uranus: [
    { name: 'Titania', radius: 0.11, distance: 1.8, speed: 1.3, color: 0xc2c9cf, inclination: 0.08 },
    { name: 'Oberon', radius: 0.1, distance: 2.2, speed: 0.95, color: 0xa8aeb5, inclination: 0.06 },
  ],
  Neptune: [{ name: 'Triton', radius: 0.13, distance: 1.95, speed: -1.15, color: 0xd9c8c4, inclination: 0.25 }],
}

interface MoonInstance {
  pivot: THREE.Group
  speed: number
}

interface PlanetInstance {
  cfg: PlanetConfig
  mesh: THREE.Mesh
  angle: number
  orbitGeo: THREE.BufferGeometry
  orbitMat: THREE.LineBasicMaterial
  moons: MoonInstance[]
  formed: number
}

export default class SolarSystem {
  public readonly group: THREE.Group
  private readonly scene: THREE.Scene
  private readonly planets: PlanetInstance[] = []
  private asteroidBelt: THREE.InstancedMesh | null = null
  private readonly satellites: THREE.Group[] = []
  private readonly satelliteMeshes: THREE.Mesh[] = []
  private voyagerPivot: THREE.Group | null = null
  private formationProgress = 0
  private isForming = false
  private readonly textureLoader = new THREE.TextureLoader()

  private readonly comet = new Comet()

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.group = new THREE.Group()
    this.group.visible = false

    this.buildPlanets()
    this.group.add(this.comet.group)
    this.buildAsteroidBelt()
    this.buildSatellites()
    this.scene.add(this.group)
  }

  private loadTexture(path: string): THREE.Texture {
    const texture = this.textureLoader.load(path)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  private computeOrbitPosition(cfg: PlanetConfig, theta: number, out: THREE.Vector3): THREE.Vector3 {
    return computeKeplerOrbitPosition(cfg, theta, out)
  }

  private buildPlanets(): void {
    const tempPos = new THREE.Vector3()
    const moonTexture = this.loadTexture('/assets/textures/moon/moon.jpg')

    for (let i = 0; i < PLANETS.length; i++) {
      const cfg = PLANETS[i]
      const initialAngle = (i / PLANETS.length) * Math.PI * 2

      // Planet mesh
      const geo = new THREE.SphereGeometry(cfg.radius, 48, 32)
      const mat = new THREE.MeshStandardMaterial({
        map: this.loadTexture(cfg.texturePath),
        roughness: 0.78,
        metalness: 0.05,
      })
      const mesh = new THREE.Mesh(geo, mat)
      this.computeOrbitPosition(cfg, initialAngle, tempPos)
      mesh.position.copy(tempPos)
      mesh.rotation.z = cfg.tilt
      mesh.scale.setScalar(0.001)
      mesh.userData.planetName = cfg.name
      mesh.userData.planetRadius = cfg.radius
      mesh.userData.planetConfig = cfg
      if (cfg.name === 'Earth') {
        mesh.add(createAtmosphereMesh(cfg.radius, 0x4da6ff, 0.65))
      } else if (cfg.name === 'Venus') {
        mesh.add(createAtmosphereMesh(cfg.radius, 0xffcc88, 0.45))
      } else if (cfg.name === 'Mars') {
        mesh.add(createAtmosphereMesh(cfg.radius, 0xff7744, 0.3))
      }

      this.group.add(mesh)

      // Individual moons for this planet
      const moons: MoonInstance[] = []
      const moonSpecs = PLANET_MOONS[cfg.name] ?? []
      for (let m = 0; m < moonSpecs.length; m++) {
        const spec = moonSpecs[m]
        const pivot = new THREE.Group()
        pivot.rotation.z = spec.inclination
        pivot.rotation.y = (m / Math.max(1, moonSpecs.length)) * Math.PI * 2

        const moonGeo = new THREE.SphereGeometry(spec.radius, 20, 14)
        const moonMat = new THREE.MeshStandardMaterial({
          map: moonTexture,
          color: spec.color,
          roughness: 0.9,
        })
        const moonMesh = new THREE.Mesh(moonGeo, moonMat)
        moonMesh.position.set(spec.distance, 0, 0)
        pivot.add(moonMesh)
        mesh.add(pivot)

        moons.push({ pivot, speed: spec.speed })
      }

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

      // Full 360-degree elliptical trajectory line (drawn once during formation)
      const orbitPoints: THREE.Vector3[] = []
      for (let s = 0; s <= ORBIT_SEGMENTS; s++) {
        const theta = initialAngle + (s / ORBIT_SEGMENTS) * Math.PI * 2
        orbitPoints.push(this.computeOrbitPosition(cfg, theta, new THREE.Vector3()))
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints)
      orbitGeo.setDrawRange(0, 0)

      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x9bc4ff,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })

      const orbitLine = new THREE.Line(orbitGeo, orbitMat)
      orbitLine.frustumCulled = false
      this.group.add(orbitLine)

      this.planets.push({
        cfg,
        mesh,
        angle: initialAngle,
        orbitGeo,
        orbitMat,
        moons,
        formed: 0,
      })
    }
  }

  private buildAsteroidBelt(): void {
    const count = 800
    const geo = new THREE.DodecahedronGeometry(0.11, 0)
    const mat = new THREE.MeshStandardMaterial({
      color: 0x9e9489,
      roughness: 0.92,
      metalness: 0.08,
    })
    const instanced = new THREE.InstancedMesh(geo, mat, count)
    const dummy = new THREE.Object3D()

    for (let i = 0; i < count; i++) {
      const r = 19.6 + Math.random() * 3.2
      const theta = Math.random() * Math.PI * 2
      const y = (Math.random() - 0.5) * 0.9

      dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r)
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0)
      const s = 0.6 + Math.random() * 1.4
      dummy.scale.set(s, s * 0.8, s * 1.1)
      dummy.updateMatrix()
      instanced.setMatrixAt(i, dummy.matrix)
    }

    instanced.instanceMatrix.needsUpdate = true
    this.asteroidBelt = instanced
    this.group.add(instanced)
  }

  private createSatelliteModel(cfg: SatelliteConfig): THREE.Group {
    const satGroup = new THREE.Group()

    const bodyGeo = new THREE.BoxGeometry(0.24, 0.18, 0.24)
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe6e9ef, metalness: 0.7, roughness: 0.3 })
    const body = new THREE.Mesh(bodyGeo, bodyMat)
    body.userData.satelliteConfig = cfg
    satGroup.add(body)
    this.satelliteMeshes.push(body)

    const panelGeo = new THREE.BoxGeometry(0.95, 0.02, 0.22)
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x2a5cb8, metalness: 0.5, roughness: 0.25 })
    const panels = new THREE.Mesh(panelGeo, panelMat)
    panels.userData.satelliteConfig = cfg
    satGroup.add(panels)
    this.satelliteMeshes.push(panels)

    const dishGeo = new THREE.ConeGeometry(0.14, 0.09, 16, 1, true)
    const dishMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, side: THREE.DoubleSide, metalness: 0.6 })
    const dish = new THREE.Mesh(dishGeo, dishMat)
    dish.position.set(0, 0.15, 0)
    dish.rotation.x = Math.PI
    dish.userData.satelliteConfig = cfg
    satGroup.add(dish)
    this.satelliteMeshes.push(dish)

    return satGroup
  }

  private buildSatellites(): void {
    // 1. ISS orbiting Earth
    const earth = this.planets.find((p) => p.cfg.name === 'Earth')
    if (earth) {
      const issPivot = new THREE.Group()
      const iss = this.createSatelliteModel({
        name: 'International Space Station (ISS)',
        type: 'Orbital Research Laboratory',
        operator: 'NASA / Roscosmos / ESA / JAXA / CSA',
        orbitRegion: 'Low Earth Orbit (~408 km)',
        speed: '27,600 km/h',
        launchYear: '1998',
        description: 'Modular space station orbiting Earth every 90 minutes, serving as a microgravity research laboratory.',
      })
      iss.position.set(1.05, 0.18, 0)
      iss.scale.setScalar(0.55)
      issPivot.add(iss)
      earth.mesh.add(issPivot)
      this.satellites.push(issPivot)
    }

    // 2. Voyager 1 in outer Solar System
    const voyagerPivot = new THREE.Group()
    const voyager = this.createSatelliteModel({
      name: 'Voyager 1 Probe',
      type: 'Interstellar Space Probe',
      operator: 'NASA / JPL',
      orbitRegion: 'Outer Solar System / Heliopause',
      speed: '61,500 km/h',
      launchYear: '1977',
      description: 'Farthest human-made spacecraft from Earth, exploring the outer planets and interstellar medium.',
    })
    voyager.position.set(53.0, 2.5, -12.0)
    voyager.scale.setScalar(1.3)
    voyagerPivot.add(voyager)
    this.group.add(voyagerPivot)
    this.voyagerPivot = voyagerPivot
  }

  public startFormation(): void {
    this.isForming = true
    this.formationProgress = 0
    this.comet.update(delta)

    for (const p of this.planets) {
      p.formed = 0
      p.mesh.scale.setScalar(0.001)
      p.orbitGeo.setDrawRange(0, 0)
    }
  }

  public getPlanetMeshes(): THREE.Mesh[] {
    return this.planets.map((p) => p.mesh)
  }

  public getPlanetByName(name: string): THREE.Mesh | undefined {
    return this.planets.find((p) => p.mesh.userData.planetName === name)?.mesh
  }

  public getAsteroidBelt(): THREE.InstancedMesh | null {
    return this.asteroidBelt
  }

  public getAsteroidWorldPosition(instanceId: number, out: THREE.Vector3): boolean {
    if (!this.asteroidBelt) return false
    const mat = new THREE.Matrix4()
    this.asteroidBelt.getMatrixAt(instanceId, mat)
    out.setFromMatrixPosition(mat)
    out.applyMatrix4(this.asteroidBelt.matrixWorld)
    return true
  }

  public getSatelliteMeshes(): THREE.Mesh[] {
    return this.satelliteMeshes
  }

  public setVisible(visible: boolean): void {
    this.group.visible = visible
  }

  public update(delta: number): void {
    if (!this.group.visible) return

    if (this.isForming) {
      this.formationProgress += delta * 2.4 // Smooth fast formation
      for (let i = 0; i < this.planets.length; i++) {
        const p = this.planets[i]
        const localT = THREE.MathUtils.clamp(this.formationProgress - i * 0.55, 0, 1)
        const eased = localT < 0.5 ? 2 * localT * localT : 1 - Math.pow(-2 * localT + 2, 2) / 2
        p.formed = eased
        p.mesh.scale.setScalar(Math.max(0.001, eased))
        const drawCount = localT > 0 ? Math.max(2, Math.floor(eased * (ORBIT_SEGMENTS + 1))) : 0
        p.orbitGeo.setDrawRange(0, drawCount)
      }
      if (this.formationProgress >= this.planets.length * 0.55 + 1.0) {
        this.isForming = false
      }
    }

    if (this.asteroidBelt && delta > 0) {
      this.asteroidBelt.rotation.y += delta * 0.04
    }

    for (const sat of this.satellites) {
      sat.rotation.y += delta * 2.2
    }
    if (this.voyagerPivot && delta > 0) {
      this.voyagerPivot.rotation.y += delta * 0.025
    }

    const tempPos = new THREE.Vector3()
    this.comet.update(delta)

    for (const p of this.planets) {
      if (p.formed <= 0.01 && this.isForming) continue

      p.angle = advanceTrueAnomaly(p.cfg, p.angle, delta)
      this.computeOrbitPosition(p.cfg, p.angle, tempPos)
      p.mesh.position.copy(tempPos)
      p.mesh.rotation.y += delta * p.cfg.rotationSpeed

      for (const m of p.moons) {
        m.pivot.rotation.y += delta * m.speed
      }
    }
  }
}
