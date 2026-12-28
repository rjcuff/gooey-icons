const DRAG_DISTANCE = 6; // px. Less than this is a click.
const SPEED_TIME = 80; // ms. The speed of a throw comes from the last moment before letting go.
const FAST = 150; // px per second. A press on a wall this fast only stops it.

// Turns dragging and sideways scrolling into moves.
//   canDrag   returns false when there is nothing to drag
//   onPress   runs on every press, and returns how fast the wall was moving
//   onStart   runs once a press becomes a drag
//   onMove    receives how far to move, in px
//   onThrow   receives the speed when letting go, in px per second
//   onClick   receives the event of a press that was not a drag
//
// On touch only sideways counts. The browser keeps up and down for scrolling the page,
// because the wall has touch-action: pan-y.
export function listenForDrag(wall, { canDrag, onPress, onStart, onMove, onThrow, onClick }) {
  let press = null; // { id, isTouch, start, last, isDragging, points }
  let shouldIgnoreClick = false;

  wall.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || press) return;
    shouldIgnoreClick = onPress() > FAST;
    const point = getPoint(event);
    press = {
      id: event.pointerId,
      isTouch: event.pointerType === 'touch',
      start: point,
      last: point,
      isDragging: false,
      points: [point],
    };
  });

  wall.addEventListener('pointermove', (event) => {
    if (event.pointerId !== press?.id || !canDrag()) return;
    const point = getPoint(event);
    if (!press.isDragging) {
      if (getLength(press.start, point) < DRAG_DISTANCE) return;
      press.isDragging = true;
      press.last = point; // starting here avoids a jump of 6 px
      shouldIgnoreClick = true;
      wall.setPointerCapture(event.pointerId);
      onStart();
    }
    onMove({ x: point.x - press.last.x, y: press.isTouch ? 0 : point.y - press.last.y });
    press.last = point;
    press.points = [...press.points.filter(({ time }) => point.time - time < SPEED_TIME), point];
  });

  function letGo(event) {
    if (event.pointerId !== press?.id) return;
    const { isDragging, isTouch, points } = press;
    press = null;
    if (!isDragging) return;
    const speed = event.type === 'pointerup' ? getSpeed(points, event.timeStamp) : { x: 0, y: 0 };
    onThrow({ x: speed.x, y: isTouch ? 0 : speed.y });
  }
  wall.addEventListener('pointerup', letGo);
  wall.addEventListener('pointercancel', letGo);

  wall.addEventListener('click', (event) => {
    if (!shouldIgnoreClick) onClick(event);
    shouldIgnoreClick = false;
  });

  // Only a sideways scroll moves the wall. Up and down is left to the page.
  wall.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || !canDrag()) return;
    event.preventDefault(); // or the browser could go back a page
    onPress();
    onMove({ x: -event.deltaX, y: 0 });
  }, { passive: false });
}

function getPoint(event) {
  return { x: event.clientX, y: event.clientY, time: event.timeStamp };
}

function getLength(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

// Holding still before letting go leaves only old points, so the wall stays put.
function getSpeed(points, now) {
  const recent = points.filter(({ time }) => now - time < SPEED_TIME);
  const from = recent[0];
  const to = recent.at(-1);
  const seconds = (now - from?.time) / 1000;
  if (recent.length < 2 || seconds <= 0) return { x: 0, y: 0 };
  return { x: (to.x - from.x) / seconds, y: (to.y - from.y) / seconds };
}
