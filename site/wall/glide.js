import { createSpring, moveSpring } from '../../src/engine/spring.js';

const SLOWDOWN = 3.2; // how quickly a throw loses speed. Higher stops sooner.
const SLOWEST = 12; // px per second. Slower than this counts as stopped.
const TO_ICON = { stiffness: 260, drag: 32 }; // moving to an icon picked with the keyboard

// Where the wall is, and how it moves when nobody holds it.
export function createGlide() {
  const x = createSpring();
  const y = createSpring();
  let mode = 'still'; // or 'thrown', or 'to icon'

  function jumpTo(point) {
    mode = 'still';
    Object.assign(x, { position: point.x, speed: 0 });
    Object.assign(y, { position: point.y, speed: 0 });
  }

  function throwWith(speed) {
    x.speed = speed.x;
    y.speed = speed.y;
    mode = getSpeed() > SLOWEST ? 'thrown' : 'still';
  }

  // Keeps the speed it has, so holding an arrow key is one smooth move.
  function glideTo(point) {
    x.target = point.x;
    y.target = point.y;
    mode = 'to icon';
  }

  // Returns true once the wall is still.
  function move(seconds) {
    if (mode === 'thrown') moveThrown(seconds);
    if (mode === 'to icon') moveToIcon(seconds);
    return mode === 'still';
  }

  function moveThrown(seconds) {
    // This way it covers the same distance on 60 Hz and 120 Hz screens.
    const speedLeft = Math.exp(-SLOWDOWN * seconds);
    for (const spring of [x, y]) {
      spring.position += (spring.speed * (1 - speedLeft)) / SLOWDOWN;
      spring.speed *= speedLeft;
    }
    if (getSpeed() < SLOWEST) mode = 'still';
  }

  function moveToIcon(seconds) {
    const isXDone = moveSpring(x, TO_ICON.stiffness, TO_ICON.drag, seconds);
    const isYDone = moveSpring(y, TO_ICON.stiffness, TO_ICON.drag, seconds);
    if (isXDone && isYDone) mode = 'still';
  }

  const getSpeed = () => Math.hypot(x.speed, y.speed);
  const getOffset = () => ({ x: x.position, y: y.position });
  // Where it is going, which is where it is unless an arrow key moved it.
  const getGoal = () => (mode === 'to icon' ? { x: x.target, y: y.target } : getOffset());

  return { jumpTo, throwWith, glideTo, move, getOffset, getGoal, getSpeed };
}
