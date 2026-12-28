import { addPoint, getPoint, getSpeed } from './pointerSpeed.js';
import { hasSheet } from './screens.js';

const DRAG_DISTANCE = 6; // px. Less than this is a tap.
const FLICK = 500; // px per second. This fast closes it, however short the swipe.
const FAR = 0.4; // of its height. Dragged this far closes it, however slow.
const RESISTANCE = 0.15; // pulling up moves it only this part of the way
const CLOSE_TIME = 300; // ms

// Lets a finger drag the pop-up down when it is a sheet. sheet.css does the rest: when the
// finger lets go, a transition carries on from wherever the sheet is, back up or away.
export function makeSheetDraggable(dialog) {
  let press = null; // { id, start, offset, isDragging, points }

  // If everything fits, a finger can drag from anywhere. If not, it scrolls, and only the
  // title drags.
  const isScrolling = () => dialog.scrollHeight > dialog.clientHeight + 1;
  new ResizeObserver(() => dialog.classList.toggle('scrolls', isScrolling())).observe(dialog);

  function canDragFrom(element) {
    if (element === dialog || element.closest('pre, .goo-slider')) return false;
    return !isScrolling() || Boolean(element.closest('.title-row'));
  }

  dialog.addEventListener('pointerdown', (event) => {
    const isFinger = event.pointerType === 'touch' && !press;
    if (!isFinger || !hasSheet.matches || !dialog.open || !canDragFrom(event.target)) return;
    const offset = new DOMMatrix(getComputedStyle(dialog).transform).m42;
    press = { id: event.pointerId, start: getPoint(event), offset, isDragging: false, points: [] };
    if (offset > 1) moveTo(offset); // caught while it was still moving
  });

  dialog.addEventListener('pointermove', (event) => {
    if (event.pointerId !== press?.id) return;
    const point = getPoint(event);
    if (!press.isDragging) {
      const x = Math.abs(point.x - press.start.x);
      const y = Math.abs(point.y - press.start.y);
      if (Math.max(x, y) < DRAG_DISTANCE) return;
      if (x > y) { // sideways is for the colors
        letGo(event);
        return;
      }
      press.isDragging = true;
      press.start = point;
      dialog.setPointerCapture(event.pointerId);
    }
    press.points = addPoint(press.points, point);
    moveTo(press.offset + point.y - press.start.y);
  });

  function letGo(event) {
    if (event.pointerId !== press?.id) return;
    const { points, isDragging } = press;
    press = null;
    const offset = getOffset();
    const speed = event.type === 'pointerup' ? getSpeed(points, event.timeStamp).y : 0;
    const height = dialog.offsetHeight;
    const shouldClose = isDragging && (speed > FLICK || (offset > height * FAR && speed > -FLICK));
    if (!shouldClose) {
      moveTo(0, 'released');
      return;
    }
    // The curve in sheet.css starts 2.25 times faster than its average. With this time it
    // leaves at the speed of the finger.
    const time = speed > 0 ? (2.25 * (height - offset) * 1000) / speed : CLOSE_TIME;
    dialog.style.setProperty('--close-time', `${Math.round(Math.min(CLOSE_TIME, Math.max(150, time)))}ms`);
    dialog.classList.remove('dragging');
    dialog.close();
  }
  dialog.addEventListener('pointerup', letGo);
  dialog.addEventListener('pointercancel', letGo);

  const getOffset = () => Number(dialog.style.getPropertyValue('--dragged')) || 0;

  // --dragged is how far down it is, in px. --dimmed is what is left of the dark behind it.
  function moveTo(offset, isReleased = false) {
    dialog.classList.toggle('dragging', !isReleased);
    const limited = offset < 0 ? offset * RESISTANCE : offset;
    dialog.style.setProperty('--dragged', limited);
    dialog.style.setProperty('--dimmed', Math.min(1, 1 - limited / dialog.offsetHeight));
  }

  // To call right before opening.
  return function reset() {
    press = null;
    dialog.classList.remove('dragging');
    for (const name of ['--dragged', '--dimmed', '--close-time']) dialog.style.removeProperty(name);
  };
}
