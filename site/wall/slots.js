// Decides which icon goes where. The wall is made of slots, each with a column and a row.
// Every other row sits half a slot to the right, like bricks.
//
// Both kinds below answer the same questions:
//   getIndex   which icon is in this slot, or -1 for none
//   getCenter  where the middle of the slot is, seen from the starting point of the wall
//   getFirst   the top left slot on screen when the wall has moved by offset

const ROWS_TO_CHECK = 12; // no screen shows the same icon further apart than this

// Repeats without an end. Every row holds all the icons, so moving sideways is enough to
// find each one. Each row starts a few icons further than the row above it.
export function createEndlessSlots(count, size) {
  const shift = findBestShift(count, size);
  return {
    isEndless: true,
    getIndex: (column, row) => wrap(column + row * shift, count),
    getCenter: (column, row) => ({
      x: (column + wrap(row, 2) / 2) * size.width,
      y: row * size.height,
    }),
    getFirst: (offset) => ({
      column: Math.floor(-offset.x / size.width),
      row: Math.floor(-offset.y / size.height),
    }),
  };
}

// For a few search results: each icon once, in rows around the middle.
export function createCenteredSlots(count, size, mostColumns) {
  const columns = Math.min(mostColumns, count, Math.ceil(Math.sqrt(count * 2.5)));
  const rows = Math.ceil(count / columns);
  const getRowLength = (row) => (row < rows - 1 ? columns : count - columns * (rows - 1));
  return {
    isEndless: false,
    columns,
    getIndex: (column, row) => {
      const isInside = row >= 0 && row < rows && column >= 0 && column < getRowLength(row);
      return isInside ? row * columns + column : -1;
    },
    getCenter: (column, row) => ({
      x: (column - (getRowLength(row) - 1) / 2) * size.width,
      y: (row - (rows - 1) / 2) * size.height,
    }),
    getFirst: () => ({ column: 0, row: 0 }),
  };
}

// Tries every shift and keeps the one where the same icon is never close to itself.
function findBestShift(count, size) {
  let best = 0;
  let bestDistance = 0;
  for (let shift = 0; shift < count; shift += 1) {
    const distance = getNearestCopy(shift, count, size);
    if (distance > bestDistance) {
      best = shift;
      bestDistance = distance;
    }
  }
  return best;
}

function getNearestCopy(shift, count, size) {
  let nearest = count * size.width; // the next copy in the same row
  for (let row = 1; row <= ROWS_TO_CHECK; row += 1) {
    const right = wrap(-row * shift, count);
    for (const column of [right, right - count]) {
      // Seen from a pushed row, the row above or below is half a slot to the left instead.
      const halfSlot = wrap(row, 2) / 2;
      const sideways = Math.min(Math.abs(column + halfSlot), Math.abs(column - halfSlot));
      nearest = Math.min(nearest, Math.hypot(sideways * size.width, row * size.height));
    }
  }
  return nearest;
}

// Like %, but -1 becomes the last one instead of -1.
export function wrap(number, count) {
  return ((number % count) + count) % count;
}
