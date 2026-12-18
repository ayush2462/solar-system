import * as THREE from 'three'

/** Standard gravitational parameter of the Sun in scene-scaled units (AU³/yr² equivalent). */
export const SUN_MU = 4 * Math.PI * Math.PI

/**
 * Computes gravitational acceleration vector exerted by a central body of parameter `mu`
 * at `sourcePos` on a body at `targetPos`.
 */
export function computeGravitationalAcceleration(
  sourcePos: THREE.Vector3,
  targetPos: THREE.Vector3,
  mu: number = SUN_MU,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  out.subVectors(sourcePos, targetPos)
  const distSq = Math.max(out.lengthSq(), 1e-6)
  const invDist = 1 / Math.sqrt(distSq)
  const accel = mu / distSq
  return out.multiplyScalar(accel * invDist)
}

/**
 * Vis-viva equation: returns orbital speed v = sqrt(mu * (2/r - 1/a)).
 */
export function computeOrbitalSpeed(r: number, a: number, mu: number = SUN_MU): number {
  const term = 2 / Math.max(r, 1e-6) - 1 / Math.max(a, 1e-6)
  return Math.sqrt(Math.max(0, mu * term))
}
