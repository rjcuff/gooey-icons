// How fast a finger or mouse was going when it let go.
const SPEED_TIME = 80; // ms. Only this last moment counts.

export function getPoint(event) {
  return { x: event.clientX, y: event.clientY, time: event.timeStamp };
}

// Adds the newest point and forgets the ones that are too old to matter.
export function addPoint(points, point) {
  return [...points.filter(({ time }) => point.time - time < SPEED_TIME), point];
}

// In px per second. Holding still before letting go leaves only old points, so that is 0.
export function getSpeed(points, now) {
  const recent = points.filter(({ time }) => now - time < SPEED_TIME);
  const from = recent[0];
  const to = recent.at(-1);
  const seconds = (now - from?.time) / 1000;
  if (recent.length < 2 || seconds <= 0) return { x: 0, y: 0 };
  return { x: (to.x - from.x) / seconds, y: (to.y - from.y) / seconds };
}
