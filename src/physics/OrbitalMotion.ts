import * as THREE from 'three'

export interface OrbitalElements {
  /** Semi-major axis (scene units) */
  distance: number
  /** Orbital eccentricity (0 = circle, < 1 = ellipse) */
  eccentricity: number
  /** Orbital inclination in radians */
  inclination: number
  /** Base angular speed (rad/s at 1x) */
  orbitSpeed: number
}

/**
 * Computes the 3D position on a tilted Keplerian ellipse for a given true anomaly `theta`.
 * Uses the polar equation r = a(1 - e²) / (1 + e cos θ).
 */
export function computeOrbitPosition(
  elements: OrbitalElements,
  theta: number,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const a = elements.distance
  const e = elements.eccentricity
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta))
  const x = r * Math.cos(theta)
  const z = r * Math.sin(theta)
  const y = z * Math.sin(elements.inclination)
  const zTilted = z * Math.cos(elements.inclination)
  return out.set(x, y, zTilted)
}

/**
 * Advances the true anomaly `theta` according to Kepler's Second Law (equal areas in equal times):
 * dθ/dt ∝ (a / r)².
 */
export function advanceTrueAnomaly(
  elements: OrbitalElements,
  theta: number,
  delta: number
): number {
  const a = elements.distance
  const e = elements.eccentricity
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta))
  const keplerFactor = Math.pow(a / r, 2)
  return theta + delta * elements.orbitSpeed * keplerFactor
}
