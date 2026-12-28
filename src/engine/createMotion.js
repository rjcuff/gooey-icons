import { createAnimationLoop } from './animationLoop.js';
import { drawShape, getKind } from './drawShapes.js';
import {
  BURST_TIME, DIMMED, PLAY_TIME, SQUASH_KICK, STRETCH_KICK, TILT, WOBBLE,
  createMovingShape, getBodyTransform, getMeltDrag, getNumbers, moveShape,
} from './motion.js';
import { createSpring, moveSpring } from './spring.js';

// Moves an icon that is already on the page.
//
//   body       the group that moves as one piece
//   gooLayer   the group inside it whose shapes melt together
//   markLayer  the group inside it with the details on top
//
// switchesOnHover false keeps an icon with two drawings on the first one, until you call
// switchShape yourself.
export function createMotion({ body, gooLayer, markLayer }, icon, { switchesOnHover = true } = {}) {
  const { onName, turn = 0, swing = 0 } = icon;
  const hasTwoDrawings = Boolean(onName) && switchesOnHover;
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const gooElements = [...gooLayer.children];
  const markElements = [...markLayer.children];
  const shapes = icon.parts.map((part) => ({
    element: (part.top ? markElements : gooElements).shift(),
    ...createMovingShape(part, getKind(part)),
  }));

  const wobble = createSpring();
  const tilt = createSpring();
  let meltDrag = getMeltDrag(0.5);
  let burstTimer = 0;
  let stopTimer = 0;

  // Called when it starts playing, and when a mouse press that squeezed it is let go.
  function play() {
    clearTimeout(stopTimer);
    if (hasTwoDrawings) {
      switchShape(true);
      return;
    }
    setStretchTarget(1);
    wobble.speed += STRETCH_KICK;
    animate();
  }

  // Called when it stops playing.
  function stop() {
    clearTimeout(stopTimer);
    if (hasTwoDrawings) {
      switchShape(false);
      return;
    }
    setStretchTarget(0);
    wobble.speed += SQUASH_KICK;
    tilt.speed += swing;
    animate();
  }

  // Stretches and lets go by itself.
  function playOnce() {
    play();
    stopTimer = setTimeout(stop, PLAY_TIME);
  }

  // Called when the mouse is pressed on an icon that is already playing.
  function squeeze() {
    clearTimeout(burstTimer);
    setStretchTarget(0);
    wobble.speed += SQUASH_KICK;
    animate();
  }

  // For icons with two drawings, like plus and check. The pieces burst apart for a
  // moment, then settle as the other drawing, so it always ends as a finished icon.
  function switchShape(isOn) {
    for (const shape of shapes) shape.switching.target = isOn ? 1 : 0;
    wobble.speed += isOn ? STRETCH_KICK : SQUASH_KICK;
    burst();
    animate();
  }

  function burst() {
    // Without this, an older timer could end the new burst too early.
    clearTimeout(burstTimer);
    if (prefersReducedMotion.matches) {
      setStretchTarget(0);
      return;
    }
    setStretchTarget(1);
    burstTimer = setTimeout(() => {
      setStretchTarget(0);
      animate();
    }, BURST_TIME);
  }

  function setStretchTarget(target) {
    for (const shape of shapes) shape.stretching.target = target;
  }

  function animate() {
    if (prefersReducedMotion.matches) showWithoutMotion();
    else loop.start();
  }

  const loop = createAnimationLoop((seconds) => {
    // Move every spring first. Stopping at the first busy one would freeze the rest.
    const resting = shapes.map((shape) => moveShape(shape, meltDrag, seconds));
    resting.push(moveSpring(wobble, WOBBLE.stiffness, WOBBLE.drag, seconds));
    resting.push(moveSpring(tilt, TILT.stiffness, TILT.drag, seconds));
    draw();
    return resting.every(Boolean);
  });

  // Reduced motion: icons with two drawings change at once. The others dim while they play.
  function showWithoutMotion() {
    const isPlaying = shapes[0].stretching.target === 1;
    gooLayer.style.opacity = isPlaying ? DIMMED : 1;
    for (const shape of shapes) {
      shape.stretching.position = 0;
      shape.switching.position = shape.switching.target;
    }
    wobble.speed = 0;
    tilt.speed = 0;
    draw();
  }

  function draw() {
    for (const shape of shapes) {
      drawShape(shape.element, shape.kind, getNumbers(shape, turn));
    }
    body.setAttribute('transform', getBodyTransform(wobble.position, tilt.position));
  }

  function setGoo(goo) {
    meltDrag = getMeltDrag(goo);
  }

  // Leaves the icon as it was found, at rest.
  function destroy() {
    clearTimeout(burstTimer);
    clearTimeout(stopTimer);
    loop.stop();
    gooLayer.style.opacity = '';
    for (const { element, kind, rest } of shapes) drawShape(element, kind, rest);
    body.removeAttribute('transform');
  }

  return { play, stop, playOnce, squeeze, switchShape, setGoo, destroy };
}
