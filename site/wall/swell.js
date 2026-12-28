import { getDistance } from './cells.js';

const BIGGEST = 1.35; // the size right under the mouse
export const SWELL_DISTANCE = 150; // px from the mouse where icons are back to normal
const SPEED = 14; // how quickly an icon gets to its size

// Icons near the mouse grow. Only those, and the ones still shrinking back, are touched.
export function createSwell() {
  const sizes = new Map(); // from cell to its size now

  // point is null when nothing should swell. Returns true once every icon has its size.
  function move(point, nearCells, seconds) {
    for (const cell of nearCells) if (!sizes.has(cell)) sizes.set(cell, 1);

    let isDone = true;
    const step = 1 - Math.exp(-SPEED * seconds);
    for (const [cell, size] of sizes) {
      const goal = point ? getGoal(getDistance(cell, point)) : 1;
      if (size === goal && goal !== 1) continue;
      const isClose = Math.abs(goal - size) < 0.002;
      const next = isClose ? goal : size + (goal - size) * step;
      if (!isClose) isDone = false;
      if (next === 1) {
        reset(cell);
        continue;
      }
      sizes.set(cell, next);
      cell.holder.style.transform = `scale(${next.toFixed(3)})`;
    }
    return isDone;
  }

  function reset(cell) {
    if (sizes.delete(cell)) cell.holder.style.transform = '';
  }

  return { move, reset };
}

// A soft hill: flat at the top, and flat again where it ends.
function getGoal(distance) {
  if (distance >= SWELL_DISTANCE) return 1;
  const height = (1 - (distance / SWELL_DISTANCE) ** 2) ** 2;
  return 1 + (BIGGEST - 1) * height;
}
