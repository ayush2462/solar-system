export interface PlanetConfig {
  name: string
  type: string
  radius: number
  distance: number
  orbitSpeed: number
  rotationSpeed: number
  tilt: number
  texturePath: string
  hasRings?: boolean
  ringInner?: number
  ringOuter?: number
  ringTexturePath?: string
  diameter: string
  distanceFromSun: string
  orbitalPeriod: string
  dayLength: string
  moons: number
  description: string
}

export const PLANETS: PlanetConfig[] = [
  {
    name: 'Mercury',
    type: 'Terrestrial Planet',
    radius: 0.38,
    distance: 6.5,
    orbitSpeed: 0.48,
    rotationSpeed: 0.12,
    tilt: 0.03,
    texturePath: '/assets/textures/mercury/mercury.jpg',
    diameter: '4,879 km',
    distanceFromSun: '57.9 million km',
    orbitalPeriod: '88 days',
    dayLength: '58.6 Earth days',
    moons: 0,
    description: 'The smallest and innermost planet in the Solar System, covered in ancient impact craters.',
  },
  {
    name: 'Venus',
    type: 'Terrestrial Planet',
    radius: 0.65,
    distance: 9.5,
    orbitSpeed: 0.35,
    rotationSpeed: -0.08,
    tilt: 3.09,
    texturePath: '/assets/textures/venus/venus.jpg',
    diameter: '12,104 km',
    distanceFromSun: '108.2 million km',
    orbitalPeriod: '225 days',
    dayLength: '243 Earth days',
    moons: 0,
    description: 'Shrouded in thick sulfuric acid clouds with a runaway greenhouse effect, making it the hottest planet.',
  },
  {
    name: 'Earth',
    type: 'Terrestrial Planet',
    radius: 0.72,
    distance: 13.5,
    orbitSpeed: 0.26,
    rotationSpeed: 0.6,
    tilt: 0.41,
    texturePath: '/assets/textures/earth/day.jpg',
    diameter: '12,742 km',
    distanceFromSun: '149.6 million km',
    orbitalPeriod: '365.25 days',
    dayLength: '24 hours',
    moons: 1,
    description: 'Our home world—the only known planet with liquid surface water and life.',
  },
  {
    name: 'Mars',
    type: 'Terrestrial Planet',
    radius: 0.5,
    distance: 17.5,
    orbitSpeed: 0.2,
    rotationSpeed: 0.55,
    tilt: 0.44,
    texturePath: '/assets/textures/mars/mars.jpg',
    diameter: '6,779 km',
    distanceFromSun: '227.9 million km',
    orbitalPeriod: '687 days',
    dayLength: '24.6 hours',
    moons: 2,
    description: 'The Red Planet, home to Olympus Mons and Valles Marineris.',
  },
  {
    name: 'Jupiter',
    type: 'Gas Giant',
    radius: 1.85,
    distance: 25.0,
    orbitSpeed: 0.11,
    rotationSpeed: 1.1,
    tilt: 0.05,
    texturePath: '/assets/textures/jupiter/jupiter.jpg',
    diameter: '139,820 km',
    distanceFromSun: '778.5 million km',
    orbitalPeriod: '11.86 years',
    dayLength: '9.9 hours',
    moons: 95,
    description: 'The largest planet in the Solar System, famous for its swirling bands and the Great Red Spot.',
  },
  {
    name: 'Saturn',
    type: 'Gas Giant',
    radius: 1.55,
    distance: 33.5,
    orbitSpeed: 0.08,
    rotationSpeed: 0.95,
    tilt: 0.47,
    texturePath: '/assets/textures/saturn/saturn.jpg',
    hasRings: true,
    ringInner: 2.0,
    ringOuter: 3.4,
    ringTexturePath: '/assets/textures/saturn/ring.png',
    diameter: '116,460 km',
    distanceFromSun: '1.43 billion km',
    orbitalPeriod: '29.45 years',
    dayLength: '10.7 hours',
    moons: 146,
    description: 'Adorned with a dazzling system of icy rings and dozens of moons including Titan.',
  },
  {
    name: 'Uranus',
    type: 'Ice Giant',
    radius: 1.05,
    distance: 41.5,
    orbitSpeed: 0.055,
    rotationSpeed: -0.7,
    tilt: 1.71,
    texturePath: '/assets/textures/uranus/uranus.jpg',
    diameter: '50,724 km',
    distanceFromSun: '2.87 billion km',
    orbitalPeriod: '84 years',
    dayLength: '17.2 hours',
    moons: 28,
    description: 'An ice giant that rotates on its side with an extreme axial tilt of 98 degrees.',
  },
  {
    name: 'Neptune',
    type: 'Ice Giant',
    radius: 1.02,
    distance: 48.5,
    orbitSpeed: 0.04,
    rotationSpeed: 0.68,
    tilt: 0.49,
    texturePath: '/assets/textures/neptune/neptune.jpg',
    diameter: '49,244 km',
    distanceFromSun: '4.50 billion km',
    orbitalPeriod: '164.8 years',
    dayLength: '16.1 hours',
    moons: 16,
    description: 'The farthest known major planet, swept by supersonic winds and deep-blue methane clouds.',
  },
]
