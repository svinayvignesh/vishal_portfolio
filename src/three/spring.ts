/**
 * A critically damped spring (the "SmoothDamp" used in game engines): eases in
 * and out with no overshoot, and keeps its velocity when the target moves, so
 * motion that follows scrolling or dragging never stutters or snaps.
 */
export class Spring {
  value: number;
  velocity = 0;

  constructor(value: number) {
    this.value = value;
  }

  /** Advances toward `target`. `smoothTime` ≈ seconds to cover most of the gap. */
  step(target: number, smoothTime: number, delta: number) {
    if (delta <= 0) return this.value;
    const omega = 2 / Math.max(smoothTime, 1e-4);
    const x = omega * delta;
    const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = this.value - target;
    const temp = (this.velocity + omega * change) * delta;
    this.velocity = (this.velocity - omega * temp) * decay;
    let next = target + (change + temp) * decay;
    // Never overshoot the target.
    if (target - this.value > 0 === next > target) {
      next = target;
      this.velocity = 0;
    }
    this.value = next;
    return next;
  }

  /** True once the spring has effectively arrived; rendering can stop. */
  settled(target: number, epsilon = 1e-4) {
    return Math.abs(this.value - target) < epsilon && Math.abs(this.velocity) < epsilon * 10;
  }

  snap(value: number) {
    this.value = value;
    this.velocity = 0;
  }
}

/**
 * The time step for one rendered frame, capped so a slow frame (a model being
 * uploaded to the GPU) can't throw anything across the stage. Pauses between
 * on-demand frames are dropped from the clock when a new frame is requested
 * (see FrameRequests in StageCanvas.tsx), so they never show up here.
 */
export const frameStep = (delta: number) => Math.min(delta, 1 / 30);
