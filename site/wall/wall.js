import { createAnimationLoop } from '../../src/engine/animationLoop.js';
import { hideTooltip, openTooltip } from '../tooltip.js';
import { createCells, getDistance } from './cells.js';
import { listenForDrag } from './drag.js';
import { createGlide } from './glide.js';
import { createLiveIcons } from './liveIcons.js';
import { createCenteredSlots, createEndlessSlots, wrap } from './slots.js';
import { SWELL_DISTANCE, createSwell } from './swell.js';

// How far apart the icons are, in px. Their own size is --icon in styles.css.
const SLOT = { width: 128, height: 104 };
const PHONE_SLOT = { width: 88, height: 84 };
const HOVER_DISTANCE = 46; // px from the middle of an icon that still counts as on it
const SEARCH_BOX = 88; // px at the bottom that the search box covers
const EDGE = 72; // px. An icon picked with the keyboard stays this far from the sides.

// The endless wall. onOpen receives the icon that was clicked, tapped or opened by key.
// Returns show, which puts other icons on the wall. With canCenter, icons that all fit on
// the screen are shown once, in the middle.
export function createWall(wall, { onOpen }) {
  const surface = wall.querySelector('.surface'); // what you drag and focus
  const layer = wall.querySelector('.layer'); // what moves
  const isPhone = matchMedia('(max-width: 640px)');
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const glide = createGlide();
  const swell = createSwell();
  const liveIcons = createLiveIcons();
  const cells = createCells(layer, (cell) => {
    swell.reset(cell);
    liveIcons.remove(cell);
    if (cell === hovered) hovered = null;
  });

  let icons = [];
  let canCenter = false;
  let slots = null;
  let view = { width: 0, height: 0 };
  let oldMiddle = null; // the middle of the view when the icons were last arranged
  let mouse = null; // where it is on the wall, or null when it is somewhere else
  let isDragging = false;
  let hovered = null; // the cell that is playing
  let active = null; // the slot { column, row } the arrow keys are on
  let isActiveNew = false; // the active slot still needs its ring
  let needsNames = false; // some cells have another icon since nameCells

  // Everything that moves goes through here, once per frame. It stops when all is still.
  const loop = createAnimationLoop((seconds) => {
    const isStill = glide.move(seconds) && !isDragging;
    draw();
    const point = isStill && mouse && !prefersReducedMotion.matches ? toWall(mouse) : null;
    const isSwellDone = swell.move(point, point ? cells.getNear(point, SWELL_DISTANCE) : [], seconds);
    if (isStill) hoverUnderMouse();
    // The ring moves right away. The other names can wait until the wall is still.
    if (isActiveNew && cells.find(active.column, active.row)) nameCells();
    if (!isStill || !isSwellDone) return false;
    if (needsNames) nameCells();
    playActive();
    return true;
  });

  function draw() {
    const { x, y } = glide.getOffset();
    layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (cells.place({ x, y }, slots, icons)) needsNames = true;
  }

  // From a point on the screen part of the wall to a point on the moving layer.
  function toWall(point) {
    const offset = glide.getOffset();
    return { x: point.x - offset.x, y: point.y - offset.y };
  }

  /* What is on the wall */

  function show(newIcons, options = {}) {
    icons = newIcons;
    canCenter = options.canCenter ?? false;
    slots = null;
    arrange();
  }

  // Runs for new icons and for a new screen size. A new size alone keeps your place.
  function arrange() {
    const oldSlots = slots;
    const middle = { x: view.width / 2, y: (view.height - SEARCH_BOX) / 2 };
    if (icons.length === 0 || view.width === 0) {
      layer.hidden = true;
      return;
    }
    layer.hidden = false;
    const size = isPhone.matches ? PHONE_SLOT : SLOT;
    const columns = Math.max(1, Math.floor((view.width - 32) / size.width));
    const rows = Math.max(1, Math.floor((view.height - SEARCH_BOX) / size.height));
    const isCentered = canCenter && icons.length <= columns * rows;

    slots = isCentered
      ? createCenteredSlots(icons.length, size, columns)
      : createEndlessSlots(icons.length, size);
    wall.classList.toggle('can-drag', slots.isEndless);
    setHovered(null);
    cells.resize(view, size);
    const canStay = oldSlots?.isEndless && slots.isEndless && oldMiddle;
    if (canStay) {
      const { x, y } = glide.getOffset();
      glide.jumpTo({ x: x + middle.x - oldMiddle.x, y: y + middle.y - oldMiddle.y });
    } else {
      setActive(null);
      glide.jumpTo(middle);
    }
    oldMiddle = middle;
    draw();
    nameCells();
  }

  new ResizeObserver(([entry]) => {
    view = { width: entry.contentRect.width, height: entry.contentRect.height };
    arrange();
  }).observe(wall);

  /* Playing */

  function hoverUnderMouse() {
    if (!mouse) return;
    const point = toWall(mouse);
    const [nearest] = cells.getNear(point, HOVER_DISTANCE)
      .sort((a, b) => getDistance(a, point) - getDistance(b, point));
    setHovered(nearest ?? null);
  }

  function setHovered(cell) {
    if (cell === hovered) return;
    if (hovered) liveIcons.stop(hovered);
    hovered = cell;
    wall.classList.toggle('on-icon', Boolean(cell));
    if (!cell) {
      hideTooltip();
      return;
    }
    liveIcons.play(cell);
    openTooltip(cell.element, cell.icon.name);
  }

  /* Mouse and touch */

  // Only remembers the place. The work happens once per frame.
  wall.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = wall.getBoundingClientRect();
    const isOnSearch = Boolean(event.target.closest('.search'));
    mouse = isOnSearch ? null : { x: event.clientX - box.left, y: event.clientY - box.top };
    if (isOnSearch) setHovered(null);
    loop.start();
  });
  wall.addEventListener('pointerleave', () => {
    mouse = null;
    setHovered(null);
    loop.start();
  });

  listenForDrag(surface, {
    canDrag: () => icons.length > 0 && slots.isEndless,
    onPress: () => {
      const speed = glide.getSpeed();
      glide.jumpTo(glide.getOffset());
      return speed;
    },
    onStart: () => {
      isDragging = true;
      wall.classList.add('dragging');
      setHovered(null);
      setActive(null); // the keys start in the middle again
      loop.start();
    },
    onMove: ({ x, y }) => {
      const offset = glide.getOffset();
      glide.jumpTo({ x: offset.x + x, y: offset.y + y });
      if (!isDragging) { // a sideways scroll
        setHovered(null);
        setActive(null);
      }
      loop.start();
    },
    onThrow: (speed) => {
      isDragging = false;
      wall.classList.remove('dragging');
      if (!prefersReducedMotion.matches) glide.throwWith(speed);
      loop.start();
    },
    onClick: (event) => {
      const cell = cells.getByElement(event.target.closest('.cell'));
      if (cell) open(cell);
    },
  });

  function open(slot) {
    setActive(slot);
    onOpen(icons[slot.index], icons);
  }

  /* Keyboard. The wall itself keeps the focus, and points at one icon. */

  surface.addEventListener('focus', () => {
    if (!surface.matches(':focus-visible') || icons.length === 0) return;
    goTo(getStart());
  });
  surface.addEventListener('blur', () => { if (!mouse) setHovered(null); });

  surface.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey || icons.length === 0) return;
    const start = getStart();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open(start);
      return;
    }
    const slot = getNextSlot(event.key, start);
    if (!slot) return;
    event.preventDefault(); // or the page would scroll too
    goTo(slot);
  });

  // The slot the keys are on, or the one in the middle to begin with. With fast keys the
  // wall may still be on its way there, so this must not depend on what is on screen.
  function getStart() {
    if (active) return { ...active, index: slots.getIndex(active.column, active.row) };
    return cells.getNearest(toWall({ x: view.width / 2, y: (view.height - SEARCH_BOX) / 2 }));
  }

  function getNextSlot(key, { column, row, index }) {
    const last = icons.length - 1;
    const moves = {
      ArrowLeft: { column: column - 1, row },
      ArrowRight: { column: column + 1, row },
      ArrowUp: { column, row: row - 1 },
      ArrowDown: { column, row: row + 1 },
      Home: getSlotOf(0, { column, row, index }),
      End: getSlotOf(last, { column, row, index }),
    };
    const slot = moves[key];
    if (!slot) return null;
    if (slots.getIndex(slot.column, slot.row) >= 0) return slot;
    // Past the end of a row of search results: go on in the next or previous row.
    const isForward = key === 'ArrowRight' || key === 'ArrowDown';
    return getSlotOf(Math.min(last, Math.max(0, index + (isForward ? 1 : -1))), { column, row, index });
  }

  // Endless rows hold every icon, so stay in this row. Results have one slot per icon.
  function getSlotOf(newIndex, { column, row, index }) {
    if (slots.isEndless) {
      // The same icon is on both sides. Take the nearest one.
      const right = wrap(newIndex - index, icons.length);
      const left = right - icons.length;
      return { column: column + (right < -left ? right : left), row };
    }
    return { column: newIndex % slots.columns, row: Math.floor(newIndex / slots.columns) };
  }

  function goTo({ column, row }) {
    mouse = null;
    setHovered(null);
    const goal = getOffsetThatShows(slots.getCenter(column, row));
    if (prefersReducedMotion.matches) glide.jumpTo(goal);
    else glide.glideTo(goal);
    setActive({ column, row });
    loop.start();
  }

  // Moves no further than needed.
  function getOffsetThatShows(center) {
    const goal = glide.getGoal();
    if (!slots.isEndless) return goal;
    const clamp = (value, least, most) => Math.min(most, Math.max(least, value));
    return {
      x: clamp(goal.x + center.x, EDGE, view.width - EDGE) - center.x,
      y: clamp(goal.y + center.y, EDGE, view.height - SEARCH_BOX - EDGE / 2) - center.y,
    };
  }

  function setActive(slot) {
    active = slot && { column: slot.column, row: slot.row };
    isActiveNew = active !== null;
    needsNames = true;
  }

  // Gives every icon its name, and the active one its ring.
  function nameCells() {
    needsNames = false;
    isActiveNew = false;
    const cell = active && cells.find(active.column, active.row);
    layer.querySelector('.active')?.classList.remove('active');
    cells.nameCells(icons.length, cell);
    if (!cell) {
      surface.removeAttribute('aria-activedescendant');
      return;
    }
    cell.element.classList.add('active');
    surface.setAttribute('aria-activedescendant', cell.element.id);
  }

  // With the keyboard, the icon you are on plays once the wall is still.
  function playActive() {
    if (mouse || !active || !surface.matches(':focus-visible')) return;
    setHovered(cells.find(active.column, active.row));
  }

  // For when a pop-up opens on top.
  function rest() {
    mouse = null;
    setHovered(null);
    loop.start();
  }

  return { show, rest, focus: () => surface.focus({ preventScroll: true }) };
}
