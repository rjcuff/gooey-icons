// How the goo moves. Every icon uses these numbers, and so does the big blob on the site.

import { createSpring, moveSpring } from './spring.js';
import { turnShape } from './turnShape.js';

// Spring settings. More stiffness is faster. Less drag is bouncier.
const STRETCH = { stiffness: 620, drag: 30 }; // shapes pulling apart: quick, small overshoot
const MELT = { stiffness: 330 }; // shapes coming back: looser, jiggles. Drag is in getMeltDrag.
const SWITCH = { stiffness: 330, drag: 17 }; // changing drawing, like play to pause
export const WOBBLE = { stiffness: 420, drag: 13 }; // the whole icon squashing
export const TILT = { stiffness: 260, drag: 9 }; // the whole icon swinging, like the bell

// Kicks: speed added to the wobble in one go.
export const STRETCH_KICK = -1.1; // below 0 makes the icon tall and thin
export const SQUASH_KICK = 2.4; // above 0 makes it short and wide

export const BURST_TIME = 90; // ms. How long pieces fly apart when an icon changes drawing.
export const PLAY_TIME = 560; // ms. How long an icon stays stretched when it plays by itself.
export const DIMMED = 0.7; // opacity while playing, when reduced motion is on

// Runny goo jiggles for longer: drag goes from 22 (thick) to 8 (runny).
export function getMeltDrag(goo) {
  return 22 - 14 * goo;
}

// The numbers and springs that move one part of an icon.
export function createMovingShape(part, kind) {
  const rest = part[kind];
  return {
    kind,
    rest,
    pull: part.pull,
    on: part.on ?? rest,
    slow: part.slow ?? 1,
    stretching: createSpring(),
    switching: createSpring(),
  };
}

// Returns true once both of the shape's springs are resting.
export function moveShape(shape, meltDrag, seconds) {
  const { stretching, switching, slow } = shape;
  const settings = stretching.target === 1 ? STRETCH : { ...MELT, drag: meltDrag };
  const isStretchResting = moveSpring(stretching, settings.stiffness / slow, settings.drag, seconds);
  const isSwitchResting = moveSpring(switching, SWITCH.stiffness / slow, SWITCH.drag, seconds);
  return isStretchResting && isSwitchResting;
}

// Where the shape is now. It starts at the resting numbers, then goes part of the way to
// pull and to on. A spring at 0 adds nothing. A spring at 1 goes all the way.
export function getNumbers({ kind, rest, pull, on, stretching, switching }, turn) {
  const numbers = rest.map((number, i) => {
    const towardsPull = (pull[i] - number) * stretching.position;
    const towardsOn = (on[i] - number) * switching.position;
    return number + towardsPull + towardsOn;
  });
  return turnShape(kind, numbers, turn * stretching.position);
}

// SVG scales and turns around the top left corner. Moving to (32, 34), just below
// the middle, and back again makes that the center instead.
export function getBodyTransform(wobble, tilt) {
  const width = (1 + wobble).toFixed(3);
  const height = (1 - wobble).toFixed(3);
  return `translate(32 34) rotate(${tilt.toFixed(2)}) scale(${width} ${height}) translate(-32 -34)`;
}
