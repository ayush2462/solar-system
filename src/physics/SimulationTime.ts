export class SimulationTime {
  public elapsedSeconds = 0
  public timeScale = 1
  public paused = false

  /**
   * Advances simulation time by `rawDelta` seconds, returning the scaled delta.
   */
  public step(rawDelta: number): number {
    if (this.paused) return 0
    const scaled = rawDelta * this.timeScale
    this.elapsedSeconds += scaled
    return scaled
  }

  /** Approximate Earth years elapsed (at 1x, Earth's orbitSpeed 0.26 rad/s -> 2π / 0.26 ≈ 24.16s per year). */
  public get earthYears(): number {
    return (this.elapsedSeconds * 0.26) / (Math.PI * 2)
  }

  public reset(): void {
    this.elapsedSeconds = 0
  }
}
