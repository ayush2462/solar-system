// @ts-expect-error Vite provides and processes CSS imports during bundling
import './style.css'

import * as THREE from 'three'

import { OrbitControls } from
    'three/addons/controls/OrbitControls.js'
import StarField from './galaxy/StarField'
import Galaxy from './galaxy/Galaxy'
import Nebula, { QUALITY_PRESETS, type QualityPreset } from './galaxy/Nebula'
import CosmicDust from './galaxy/CosmicDust'
import StarClusters from './galaxy/StarClusters'
import Sun from './solar-system/Sun'
import SolarSystem, { type SatelliteConfig } from './solar-system/SolarSystem'
import { SimulationTime } from './physics/SimulationTime'
import type { PlanetConfig } from './data/planets'
import PostProcessing from './effects/PostProcessing'
// ============================================
// HTML ELEMENTS
// ============================================

const canvas = document.querySelector<HTMLCanvasElement>(
    '#universe'
)!

const loader = document.querySelector<HTMLDivElement>(
    '#loader'
)!

// ============================================
// SCENE
// ============================================

const scene = new THREE.Scene()

scene.background = new THREE.Color(0x000104)

// ============================================
// CAMERA
// ============================================

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
)

camera.position.set(0, 75, 165)

// ============================================
// RENDERER
// ============================================

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
})

renderer.setSize(
    window.innerWidth,
    window.innerHeight
)

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
)

renderer.outputColorSpace = THREE.SRGBColorSpace

renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1

// ============================================
// CAMERA CONTROLS
// ============================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
)

controls.enableDamping = true
controls.dampingFactor = 0.05

controls.enablePan = false
controls.enableZoom = true

controls.minDistance = 20
controls.maxDistance = 450

controls.rotateSpeed = 0.5

// ============================================
// LIGHTING
// ============================================

const sunlight = new THREE.DirectionalLight(
    0xffffff,
    3
)

sunlight.position.set(8, 4, 6)

scene.add(sunlight)

const ambientLight = new THREE.AmbientLight(
    0x9abfff,
    0.12
)

scene.add(ambientLight)

// ============================================
// STAR FIELD & GALAXY
// ============================================
const starField = new StarField(scene)
const galaxy = new Galaxy(scene)
const nebula = new Nebula(scene, 'ultra')
const cosmicDust = new CosmicDust(scene)
const starClusters = new StarClusters(scene)
galaxy.setOpacity(0)
nebula.setOpacity(0)
cosmicDust.setOpacity(0)
starClusters.setOpacity(0)

const sun = new Sun(scene)
sun.setVisible(false)
const solarSystem = new SolarSystem(scene)
const simTime = new SimulationTime()

const TOUR_STOPS = [
  { target: 'overview', title: 'The Solar System', body: 'Eight planets orbit the Sun along elliptical paths. Inner rocky planets orbit fast; outer giants orbit slowly.' },
  { target: 'Sun', title: 'The Sun (Our Star)', body: 'Contains 99.86% of the Solar System’s mass. Its gravity holds all planets, moons, and comets in orbit.' },
  { target: 'Mercury', title: 'Mercury — Closest & Fastest', body: 'Orbits the Sun in just 88 Earth days! With almost no atmosphere, it swings from 430°C by day to -180°C at night.' },
  { target: 'Venus', title: 'Venus — Hottest Planet', body: 'Spins backwards compared to most planets, and its thick CO₂ clouds trap heat in a runaway greenhouse effect.' },
  { target: 'Earth', title: 'Earth — Our Home', body: 'Its 23.4° axial tilt gives us seasons, and its distance from the Sun keeps water liquid on the surface.' },
  { target: 'Mars', title: 'Mars — The Red Planet', body: 'Iron oxide (rust) in its soil gives Mars its red color. It has the tallest volcano in the Solar System: Olympus Mons.' },
  { target: 'Jupiter', title: 'Jupiter — Giant Protector', body: 'The largest planet! A day on Jupiter lasts under 10 hours, and its Great Red Spot is a storm bigger than Earth.' },
  { target: 'Saturn', title: 'Saturn — Ringed Beauty', body: 'Its dazzling rings are made of billions of pieces of ice and rock. Saturn is so light it would float in water!' },
  { target: 'Uranus', title: 'Uranus — Sideways Ice Giant', body: 'Tilted 98° on its side, Uranus rolls around the Sun like a ball, causing 42-year-long seasons.' },
  { target: 'Neptune', title: 'Neptune — Windy & Distant', body: 'Takes 165 Earth years to orbit the Sun once, with supersonic winds reaching 2,100 km/h.' },
]
let tourIndex = 0
const tourTitleEl = document.getElementById('tour-title')
const tourBodyEl = document.getElementById('tour-body')
const simYearsEl = document.getElementById('sim-years')

function goToTourStop(idx: number): void {
  tourIndex = (idx + TOUR_STOPS.length) % TOUR_STOPS.length
  const stop = TOUR_STOPS[tourIndex]
  if (tourTitleEl) tourTitleEl.textContent = stop.title
  if (tourBodyEl) tourBodyEl.textContent = stop.body
  const pill = document.querySelector<HTMLButtonElement>(`.planet-pill[data-target="${stop.target}"]`)
  pill?.click()
}

document.getElementById('tour-prev')?.addEventListener('click', () => goToTourStop(tourIndex - 1))
document.getElementById('tour-next')?.addEventListener('click', () => goToTourStop(tourIndex + 1))
const postProcessing = new PostProcessing(renderer, scene, camera)

type ViewMode = 'idle' | 'forming_galaxy' | 'forming_solar' | 'solar'
let currentMode: ViewMode = 'forming_galaxy'
let formationTime = 0
let transitionStartPos = new THREE.Vector3(0, 75, 165)

const sunCameraPos = new THREE.Vector3(0, 48, 72)
const galaxyCameraPos = new THREE.Vector3(0, 75, 165)
const locationLabel = document.querySelector<HTMLDivElement>('.location')
const startOverlay = document.querySelector<HTMLDivElement>('#start-overlay')
const btnStart = document.querySelector<HTMLButtonElement>('#btn-start')
const formationProgressEl = document.querySelector<HTMLElement>('#formation-progress')
const formationBarEl = document.querySelector<HTMLElement>('#formation-bar')
const planetDock = document.querySelector<HTMLElement>('#planet-dock')
const dockButtons = document.querySelectorAll<HTMLButtonElement>('.dock-btn')
const timeControls = document.querySelector<HTMLElement>('#time-controls')
const btnPlayPause = document.querySelector<HTMLButtonElement>('#btn-play-pause')
const speedButtons = document.querySelectorAll<HTMLButtonElement>('.time-btn[data-speed]')
const planetInfo = document.querySelector<HTMLElement>('#planet-info')
const planetNameEl = document.querySelector<HTMLElement>('#planet-name')
const planetTypeEl = document.querySelector<HTMLElement>('#planet-type')
const planetStatsEl = document.querySelector<HTMLElement>('#planet-stats')
const planetDescEl = document.querySelector<HTMLElement>('#planet-desc')
const btnCompareEarth = document.querySelector<HTMLButtonElement>('#btn-compare-earth')
const earthCompareEl = document.querySelector<HTMLElement>('#earth-compare')

let timeScale = 1
let isPaused = false
let focusedPlanet: THREE.Mesh | null = null
let focusedObject: THREE.Object3D | null = null
let focusedAsteroidId: number | null = null
let focusedRadius = 1
let isReturningToOverview = false
const raycaster = new THREE.Raycaster()
const pointerNdc = new THREE.Vector2()
const planetWorldPos = new THREE.Vector3()
const overviewTarget = new THREE.Vector3(0, 0, 0)

controls.addEventListener('start', () => {
    isReturningToOverview = false
})

function focusPlanetMesh(mesh: THREE.Mesh | null) {
    focusedPlanet = mesh
    focusedObject = mesh
    focusedAsteroidId = null
    if (!mesh) {
        isReturningToOverview = true
        planetInfo?.classList.add('hidden')
        earthCompareEl?.classList.add('hidden')
        btnCompareEarth?.classList.remove('hidden')
        controls.minDistance = 6
        controls.maxDistance = 160
        dockButtons.forEach((b) => b.classList.toggle('active', b.dataset.planet === 'overview'))
        if (locationLabel) {
            locationLabel.textContent = 'SOLAR SYSTEM / ALL 8 PLANETS'
        }
        return
    }
    isReturningToOverview = false

    const name = (mesh.userData.planetName as string) || 'PLANET'
    const radius = (mesh.userData.planetRadius as number) || 1
    focusedRadius = radius
    controls.minDistance = radius * 2.2
    controls.maxDistance = radius * 25
    dockButtons.forEach((b) => b.classList.toggle('active', b.dataset.planet === name))

    if (locationLabel) {
        locationLabel.textContent = `SOLAR SYSTEM / ${name.toUpperCase()}`
    }

    const cfg = mesh.userData.planetConfig as PlanetConfig | undefined
    if (cfg && planetInfo && planetNameEl && planetTypeEl && planetStatsEl && planetDescEl) {
        planetNameEl.textContent = cfg.name
        planetTypeEl.textContent = cfg.type
        planetStatsEl.innerHTML = `
            <span>Diameter: ${cfg.diameter}</span>
            <span>Distance: ${cfg.distanceFromSun}</span>
            <span>Orbit: ${cfg.orbitalPeriod}</span>
            <span>Day: ${cfg.dayLength}</span>
            <span>Temp: ${cfg.temperature}</span>
            <span>Gravity: ${cfg.gravity}</span>
            <span>Axial Tilt: ${cfg.axialTilt}</span>
            <span>Moons: ${cfg.moons}</span>
        `
        planetDescEl.textContent = cfg.description
        btnCompareEarth?.classList.remove('hidden')
        earthCompareEl?.classList.add('hidden')
        if (earthCompareEl) {
            const sizeRatio = (cfg.radius / 0.72).toFixed(2)
            earthCompareEl.innerHTML = `
                <span>Size vs Earth: ${sizeRatio}x</span>
                <span>Earth Gravity: 9.81 m/s²</span>
                <span>Earth Day: 24 hours</span>
            `
        }
        planetInfo.classList.remove('hidden')
    }
}

function focusSatellite(hitMesh: THREE.Mesh, cfg: SatelliteConfig) {
    focusedPlanet = null
    focusedAsteroidId = null
    focusedObject = hitMesh.parent ?? hitMesh
    focusedRadius = 0.45
    isReturningToOverview = false
    controls.minDistance = 1.2
    controls.maxDistance = 25
    dockButtons.forEach((b) => b.classList.remove('active'))

    if (locationLabel) {
        locationLabel.textContent = `SATELLITE / ${cfg.name.toUpperCase()}`
    }
    if (planetInfo && planetNameEl && planetTypeEl && planetStatsEl && planetDescEl) {
        planetNameEl.textContent = cfg.name
        planetTypeEl.textContent = cfg.type
        planetStatsEl.innerHTML = `
            <span>Operator: ${cfg.operator}</span>
            <span>Orbit: ${cfg.orbitRegion}</span>
            <span>Speed: ${cfg.speed}</span>
            <span>Launched: ${cfg.launchYear}</span>
        `
        planetDescEl.textContent = cfg.description
        btnCompareEarth?.classList.add('hidden')
        earthCompareEl?.classList.add('hidden')
        planetInfo.classList.remove('hidden')
    }
}

function focusAsteroid(instanceId: number) {
    focusedPlanet = null
    focusedObject = null
    focusedAsteroidId = instanceId
    focusedRadius = 0.35
    isReturningToOverview = false
    controls.minDistance = 1.2
    controls.maxDistance = 30
    dockButtons.forEach((b) => b.classList.remove('active'))

    if (locationLabel) {
        locationLabel.textContent = `ASTEROID BELT / BODY #${instanceId}`
    }
    if (planetInfo && planetNameEl && planetTypeEl && planetStatsEl && planetDescEl) {
        planetNameEl.textContent = `Asteroid #${instanceId}`
        planetTypeEl.textContent = 'Main Asteroid Belt Object'
        planetStatsEl.innerHTML = `
            <span>Region: Between Mars & Jupiter</span>
            <span>Distance: 2.2 – 3.2 AU</span>
            <span>Composition: Silicate & Carbonaceous Rock</span>
            <span>Notable Neighbors: Ceres, Vesta, Pallas</span>
        `
        planetDescEl.textContent = 'A rocky remnant from the early formation of the Solar System orbiting within the Main Asteroid Belt.'
        btnCompareEarth?.classList.add('hidden')
        earthCompareEl?.classList.add('hidden')
        planetInfo.classList.remove('hidden')
    }
}

btnCompareEarth?.addEventListener('click', () => {
    earthCompareEl?.classList.toggle('hidden')
})

dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        if (currentMode !== 'solar') return
        const target = btn.dataset.planet
        if (!target || target === 'overview') {
            focusPlanetMesh(null)
        } else {
            const mesh = solarSystem.getPlanetByName(target)
            if (mesh) focusPlanetMesh(mesh)
        }
    })
})

btnPlayPause?.addEventListener('click', () => {
    isPaused = !isPaused
    btnPlayPause.textContent = isPaused ? 'Play' : 'Pause'
    btnPlayPause.classList.toggle('active', !isPaused)
})

speedButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const s = Number(btn.dataset.speed)
        if (!Number.isNaN(s)) {
            timeScale = s
            speedButtons.forEach((b) => b.classList.toggle('active', b === btn))
        }
    })
})

btnStart?.addEventListener('click', () => {
    if (currentMode !== 'idle') return
    startOverlay?.classList.add('hidden')
    formationProgressEl?.classList.remove('hidden')
    currentMode = 'forming_galaxy'
    formationTime = 0
    if (locationLabel) {
        locationLabel.textContent = 'MILKY WAY / GALAXY FORMATION'
    }
})

let pointerDownX = 0
let pointerDownY = 0
canvas.addEventListener('pointerdown', (e) => {
    pointerDownX = e.clientX
    pointerDownY = e.clientY
})
canvas.addEventListener('pointerup', (e) => {
    const dx = e.clientX - pointerDownX
    const dy = e.clientY - pointerDownY
    if (Math.hypot(dx, dy) >= 6 || currentMode !== 'solar') return

    pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1
    pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1
    raycaster.setFromCamera(pointerNdc, camera)

    const satHits = raycaster.intersectObjects(solarSystem.getSatelliteMeshes(), false)
    if (satHits.length > 0) {
        const satMesh = satHits[0].object as THREE.Mesh
        const satCfg = satMesh.userData.satelliteConfig as SatelliteConfig | undefined
        if (satCfg) {
            focusSatellite(satMesh, satCfg)
            return
        }
    }

    const planetHits = raycaster.intersectObjects(solarSystem.getPlanetMeshes(), false)
    if (planetHits.length > 0) {
        focusPlanetMesh(planetHits[0].object as THREE.Mesh)
        return
    }

    const asteroidBelt = solarSystem.getAsteroidBelt()
    if (asteroidBelt) {
        const astHits = raycaster.intersectObject(asteroidBelt, false)
        if (astHits.length > 0 && astHits[0].instanceId !== undefined) {
            focusAsteroid(astHits[0].instanceId)
        }
    }
})


let currentQuality: QualityPreset = 'ultra'
const qualityButtons = document.querySelectorAll<HTMLButtonElement>('.quality-btn')

function setQualityPreset(preset: QualityPreset) {
    currentQuality = preset
    nebula.setQuality(preset)
    sun.setQuality(preset)
    postProcessing.setQuality(preset)
    const scale = QUALITY_PRESETS[preset].resolutionScale
    const pixelRatio = Math.min(window.devicePixelRatio, 2) * scale
    renderer.setPixelRatio(pixelRatio)
    postProcessing.resize(window.innerWidth, window.innerHeight, pixelRatio)
    qualityButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.quality === preset)
    })
}

qualityButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const preset = btn.dataset.quality as QualityPreset | undefined
        if (preset) setQualityPreset(preset)
    })
})

// modeButtons.forEach((btn) => {
//     btn.addEventListener('click', () => {
//         const mode = btn.dataset.mode as ViewMode | undefined
//         if (mode) setViewMode(mode)
//     })
// })

// ============================================
// LOAD TEXTURES
// ============================================

const textureLoader = new THREE.TextureLoader()

async function loadTexture(path: string) {
    try {
        const texture = await textureLoader.loadAsync(path)

        texture.colorSpace = THREE.SRGBColorSpace

        texture.anisotropy = Math.min(
            8,
            renderer.capabilities.getMaxAnisotropy()
        )

        return texture
    } catch {
        throw new Error(`Unable to load ${path}`)
    }
}

// ============================================
// INITIALIZE UNIVERSE
// ============================================

async function initializeUniverse() {
    const [
        earthTexture,
        cloudTexture,
        moonTexture,
    ] = await Promise.all([
        loadTexture('/assets/textures/earth/day.jpg'),
        loadTexture('/assets/textures/earth/clouds.jpg'),
        loadTexture('/assets/textures/moon/moon.jpg'),
    ])

    // ==========================================
    // EARTH
    // ==========================================

    const earthGroup = new THREE.Group()

    earthGroup.rotation.z = THREE.MathUtils.degToRad(
        -23.44
    )

    scene.add(earthGroup)

    const earthGeometry = new THREE.SphereGeometry(
        2,
        128,
        64
    )

    const earthMaterial = new THREE.MeshStandardMaterial({
        map: earthTexture,
        roughness: 0.8,
        metalness: 0,
    })

    const earth = new THREE.Mesh(
        earthGeometry,
        earthMaterial
    )

    earthGroup.add(earth)

    // ==========================================
    // CLOUDS
    // ==========================================

    cloudTexture.colorSpace = THREE.NoColorSpace

    const cloudGeometry = new THREE.SphereGeometry(
        2.025,
        128,
        64
    )

    const cloudMaterial = new THREE.MeshStandardMaterial({
        alphaMap: cloudTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
    })

    const clouds = new THREE.Mesh(
        cloudGeometry,
        cloudMaterial
    )

    earthGroup.add(clouds)

    // ==========================================
    // ATMOSPHERIC GLOW
    // ==========================================

    const atmosphereGeometry = new THREE.SphereGeometry(
        2.09,
        96,
        64
    )

    const atmosphereMaterial = new THREE.ShaderMaterial({
        vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        vec4 viewPosition =
          modelViewMatrix * vec4(position, 1.0);

        vNormal = normalize(normalMatrix * normal);

        vViewPosition = -viewPosition.xyz;

        gl_Position = projectionMatrix * viewPosition;
      }
    `,

        fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        vec3 normalDirection = normalize(vNormal);
        vec3 viewDirection = normalize(vViewPosition);

        float intensity = pow(
          1.0 - abs(dot(normalDirection, viewDirection)),
          3.0
        );

        vec3 atmosphereColor = vec3(
          0.12,
          0.48,
          1.0
        );

        gl_FragColor = vec4(
          atmosphereColor,
          intensity * 0.7
        );

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,

        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
    })

    const atmosphere = new THREE.Mesh(
        atmosphereGeometry,
        atmosphereMaterial
    )

    earthGroup.add(atmosphere)

    // ==========================================
    // MOON
    // ==========================================

    const moonGeometry = new THREE.SphereGeometry(
        0.54,
        64,
        32
    )

    const moonMaterial = new THREE.MeshStandardMaterial({
        map: moonTexture,
        roughness: 1,
    })

    const moon = new THREE.Mesh(
        moonGeometry,
        moonMaterial
    )

    const moonOrbit = new THREE.Group()

    moonOrbit.rotation.z =
        THREE.MathUtils.degToRad(5.14)

    moon.position.set(4.5, 0, 0)

    moonOrbit.add(moon)

    scene.add(moonOrbit)

    // ==========================================
    // ANIMATION LOOP
    // ==========================================

    loader.hidden = true

    let previousTime = performance.now()

    function animate(currentTime: number) {

        const delta = Math.min(
            (currentTime - previousTime) / 1000,
            0.05
        )

        previousTime = currentTime

        // Earth & Moon rotation (only when visible)
        if (earthGroup.visible) {
            earth.rotation.y += delta * 0.08
            clouds.rotation.y += delta * 0.095
            moonOrbit.rotation.y += delta * 0.12
        }

        // Star field & Galaxy animation

        starField.update(delta)
        galaxy.update(delta)
        nebula.update(delta)
        cosmicDust.update(delta)
        starClusters.update(delta)
        sun.update(delta, camera)
        const simDelta = simTime.step(isPaused ? 0 : delta * timeScale)
        solarSystem.update(simDelta)
        if (simYearsEl) {
          simYearsEl.textContent = `${simTime.earthYears.toFixed(2)} Earth yrs`
        }

        // Formation sequence & planet focus camera

        if (currentMode === 'forming_galaxy') {
            formationTime += delta
            const t = Math.min(1, formationTime / 1.2)
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

            galaxy.setOpacity(eased * 0.35)
            nebula.setOpacity(eased * 0.28)
            cosmicDust.setOpacity(eased * 0.55)
            starClusters.setOpacity(eased * 0.35)

            if (t >= 1) {
                currentMode = 'forming_solar'
                formationTime = 0
                transitionStartPos.copy(camera.position)
                sun.setVisible(true)
                solarSystem.setVisible(true)
                solarSystem.startFormation()
                controls.minDistance = 6
                controls.maxDistance = 160
                if (locationLabel) {
                    locationLabel.textContent = 'SOLAR SYSTEM / FORMATION'
                }
            }
        } else if (currentMode === 'forming_solar') {
            formationTime += delta
            const t = Math.min(1, formationTime / 1.4)
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

            camera.position.lerpVectors(transitionStartPos, sunCameraPos, eased)
            controls.target.set(0, 0, 0)

            const fadeOut = 1 - eased
            galaxy.setOpacity(fadeOut * 0.35)
            nebula.setOpacity(fadeOut * 0.28)
            cosmicDust.setOpacity(fadeOut * 0.55)
            starClusters.setOpacity(fadeOut * 0.35)

            if (formationBarEl) {
                formationBarEl.style.width = `${50 + Math.round(t * 50)}%`
            }
            if (t >= 1) {
                currentMode = 'solar'
                formationProgressEl?.classList.add('hidden')
                planetDock?.classList.remove('hidden')
                timeControls?.classList.remove('hidden')
                if (locationLabel) {
                    locationLabel.textContent = 'SOLAR SYSTEM / ALL 8 PLANETS'
                }
            }
        } else if (currentMode === 'solar') {
            if (focusedObject) {
                focusedObject.getWorldPosition(planetWorldPos)
                controls.target.lerp(planetWorldPos, Math.min(1, delta * 5.0))
                const desiredDist = focusedRadius * 4.5
                const offset = camera.position.clone().sub(controls.target)
                if (offset.length() > desiredDist * 1.15) {
                    offset.setLength(THREE.MathUtils.lerp(offset.length(), desiredDist, Math.min(1, delta * 3.5)))
                    camera.position.copy(controls.target).add(offset)
                }
            } else if (focusedAsteroidId !== null && solarSystem.getAsteroidWorldPosition(focusedAsteroidId, planetWorldPos)) {
                controls.target.lerp(planetWorldPos, Math.min(1, delta * 5.0))
                const desiredDist = 2.5
                const offset = camera.position.clone().sub(controls.target)
                if (offset.length() > desiredDist * 1.15) {
                    offset.setLength(THREE.MathUtils.lerp(offset.length(), desiredDist, Math.min(1, delta * 3.5)))
                    camera.position.copy(controls.target).add(offset)
                }
            } else {
                controls.target.lerp(overviewTarget, Math.min(1, delta * 3.0))
                if (isReturningToOverview) {
                    camera.position.lerp(sunCameraPos, Math.min(1, delta * 3.0))
                    if (camera.position.distanceTo(sunCameraPos) < 0.35) {
                        camera.position.copy(sunCameraPos)
                        isReturningToOverview = false
                    }
                }
            }
        }

        // Camera controls

        controls.update()

        // Render scene with selective bloom

        postProcessing.render()
    }

    renderer.setAnimationLoop(animate)

    renderer.setAnimationLoop(animate)
}

// ============================================
// ERROR HANDLING
// ============================================

initializeUniverse().catch((error) => {
    console.error(error)

    loader.textContent =
        error instanceof Error
            ? error.message
            : 'Unable to initialize the universe.'
})

// ============================================
// RESPONSIVE RESIZE
// ============================================

window.addEventListener('resize', () => {

    camera.aspect =
        window.innerWidth / window.innerHeight

    camera.updateProjectionMatrix()

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    )

    const pixelRatio =
        Math.min(window.devicePixelRatio, 2) * QUALITY_PRESETS[currentQuality].resolutionScale
    renderer.setPixelRatio(pixelRatio)
    postProcessing.resize(window.innerWidth, window.innerHeight, pixelRatio)

    starField.resize()
    galaxy.resize()
    cosmicDust.resize()
    starClusters.resize()
    sun.resize()
})