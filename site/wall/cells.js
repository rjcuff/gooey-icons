import { showPicture } from './pictures.js';
import { wrap } from './slots.js';

// The elements on the wall. There are only enough to fill the screen. When the wall moves,
// a cell that leaves on one side is used again on the other side with another icon.
//
// onReuse runs just before a cell gets another icon.
export function createCells(layer, onReuse) {
  let cells = [];
  let columns = 0;
  let rows = 0;
  let first = null; // the slot in the top left corner when the cells were last placed

  function resize(view, size) {
    // Two extra, because the wall can stop halfway between two slots on both sides.
    columns = Math.ceil(view.width / size.width) + 2;
    rows = Math.ceil(view.height / size.height) + 2;
    for (const cell of cells) onReuse(cell);
    cells = Array.from({ length: columns * rows }, (_, i) => cells[i] ?? createCell(i));
    layer.replaceChildren(...cells.map((cell) => cell.element));
    // Makes the next place() fill every cell again.
    first = null;
    for (const cell of cells) cell.column = null;
  }

  // Returns true if any cell got another icon.
  function place(offset, slots, icons) {
    const next = slots.getFirst(offset);
    if (first && next.column === first.column && next.row === first.row) return false;
    first = next;
    cells.forEach((cell, i) => {
      const column = next.column + wrap((i % columns) - next.column, columns);
      const row = next.row + wrap(Math.floor(i / columns) - next.row, rows);
      if (cell.column !== column || cell.row !== row) fill(cell, column, row, slots, icons);
    });
    return true;
  }

  function fill(cell, column, row, slots, icons) {
    onReuse(cell);
    if (cell.element.role) setName(cell, false);
    const index = slots.getIndex(column, row);
    Object.assign(cell, { column, row, index, icon: icons[index] ?? null });
    cell.element.hidden = cell.icon === null;
    if (cell.icon === null) return;
    const { x, y } = slots.getCenter(column, row);
    Object.assign(cell, { x, y });
    cell.element.style.transform = `translate(${x}px, ${y}px)`;
    showPicture(cell.image, cell.icon);
  }

  // The cell in this slot, if it is on the wall right now.
  function find(column, row) {
    const cell = cells[wrap(row, rows) * columns + wrap(column, columns)];
    return cell?.icon && cell.column === column && cell.row === row ? cell : null;
  }

  function getByElement(element) {
    return cells.find((cell) => cell.element === element && cell.icon) ?? null;
  }

  // Every cell with its middle less than distance away from a point.
  function getNear(point, distance) {
    return cells.filter((cell) => cell.icon && getDistance(cell, point) < distance);
  }

  function getNearest(point) {
    const filled = cells.filter((cell) => cell.icon);
    const distances = filled.map((cell) => getDistance(cell, point));
    return filled[distances.indexOf(Math.min(...distances))] ?? null;
  }

  // Screen readers hear every icon once, so only one copy of each has a name. On a small
  // screen some icons are not on the wall yet: the arrow keys, Home and End bring them in.
  function nameCells(count, active) {
    const named = new Set();
    const ordered = active ? [active, ...cells.filter((cell) => cell !== active)] : cells;
    for (const cell of ordered) {
      const isFirstCopy = Boolean(cell.icon) && !named.has(cell.icon);
      if (isFirstCopy) named.add(cell.icon);
      setName(cell, isFirstCopy, count);
    }
  }

  return { resize, place, find, getByElement, getNear, getNearest, nameCells };
}

export function getDistance(cell, point) {
  return Math.hypot(cell.x - point.x, cell.y - point.y);
}

function createCell(i) {
  const image = document.createElement('img');
  image.alt = '';
  image.draggable = false;
  image.decoding = 'sync'; // or a reused cell could be empty for a moment

  const holder = document.createElement('div'); // the part that swells
  holder.className = 'holder';
  holder.append(image);

  const element = document.createElement('div');
  element.className = 'cell';
  element.id = `cell-${i}`;
  element.append(holder);
  return { element, holder, image, icon: null, column: null, row: null, x: 0, y: 0 };
}

function setName(cell, isNamed, count) {
  const { element, icon, index } = cell;
  if (!isNamed) {
    element.removeAttribute('role');
    element.removeAttribute('aria-label');
    element.setAttribute('aria-hidden', 'true');
    return;
  }
  element.removeAttribute('aria-hidden');
  element.setAttribute('role', 'option');
  element.setAttribute('aria-label', icon.name);
  element.setAttribute('aria-posinset', index + 1);
  element.setAttribute('aria-setsize', count);
}
