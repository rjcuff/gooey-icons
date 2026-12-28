// After a pause, such as a hidden tab, one frame could cover many seconds.
const LONGEST_FRAME = 0.05; // seconds

// Calls update(seconds) before each screen refresh until update returns true.
// It is safe to call start while running, and stop while resting.
export function createAnimationLoop(update) {
  let frameId = 0;
  let lastTime = 0;

  function runFrame(now) {
    // The first frame can be stamped slightly before start() ran, so never go below 0.
    const seconds = Math.max(0, Math.min((now - lastTime) / 1000, LONGEST_FRAME));
    lastTime = now;

    const isFinished = update(seconds);
    if (isFinished) {
      frameId = 0;
      return;
    }
    frameId = requestAnimationFrame(runFrame);
  }

  function start() {
    if (frameId) return;
    lastTime = performance.now();
    frameId = requestAnimationFrame(runFrame);
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
  }

  return { start, stop };
}
