export interface MoonConfig {
  name: string
  parent: string
  radius: number
  distance: number
  speed: number
  color: number
  fact: string
}

export const MAJOR_MOONS: MoonConfig[] = [
  {
    name: 'Moon',
    parent: 'Earth',
    radius: 0.19,
    distance: 1.5,
    speed: 1.2,
    color: 0xcfcfcf,
    fact: 'Earth’s only natural satellite; its gravity causes ocean tides.',
  },
  {
    name: 'Phobos',
    parent: 'Mars',
    radius: 0.08,
    distance: 0.9,
    speed: 2.1,
    color: 0x9b8a7d,
    fact: 'Orbits Mars faster than Mars rotates, rising in the west and setting in the east.',
  },
  {
    name: 'Io',
    parent: 'Jupiter',
    radius: 0.18,
    distance: 2.6,
    speed: 1.6,
    color: 0xe6c85c,
    fact: 'The most volcanically active body in the Solar System.',
  },
  {
    name: 'Europa',
    parent: 'Jupiter',
    radius: 0.16,
    distance: 3.1,
    speed: 1.15,
    color: 0xd8d2c5,
    fact: 'Covered in a smooth ice crust hiding a vast subsurface saltwater ocean.',
  },
  {
    name: 'Ganymede',
    parent: 'Jupiter',
    radius: 0.24,
    distance: 3.7,
    speed: 0.85,
    color: 0x9f998e,
    fact: 'The largest moon in the Solar System—bigger than the planet Mercury.',
  },
  {
    name: 'Titan',
    parent: 'Saturn',
    radius: 0.23,
    distance: 4.1,
    speed: 0.75,
    color: 0xd9a85e,
    fact: 'Has a thick nitrogen atmosphere and liquid methane lakes on its surface.',
  },
]
