import { createAnimationLoop } from '../src/engine/animationLoop.js';
import { createSvgElement, getKind } from '../src/engine/drawShapes.js';
import { shareGooFilter, shareMarkFilter } from '../src/engine/gooFilter.js';
import {
  BURST_TIME, DIMMED, PLAY_TIME, SQUASH_KICK, STRETCH_KICK, TILT, WOBBLE,
  createMovingShape, getBodyTransform, getMeltDrag, getNumbers, moveShape,
} from '../src/engine/motion.js';
import { createSpring, moveSpring } from '../src/engine/spring.js';
import { blendOutlines, findNearest, getOutline, planPoly, shrinkOutline, writeOutline } from './outlines.js';
import { recolorIcon, toRgb } from '../src/engine/recolorIcon.js';

const MORPH = { stiffness: 190, drag: 19 }; // one icon turning into the next
const PLAY_AFTER = 260; // ms. The new icon is nearly there, so it does its own move.

// One blob of goo that can become any icon.
//
// svg needs viewBox "0 0 64 64" and overflow visible. Returns:
//   show        melts from whatever is on screen into this icon, which then plays once.
//               With { instant: true } it is simply there.
//   setColor    any color, or null for the icon's own
//   setGoo      how runny it is, from 0 to 1
//   playOnce    the icon's own motion, start to end
//   play, stop, squeeze   the same in steps, for playOnHover
export function createMorphIcon(svg) {
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const body = createSvgElement('g');
  const layers = { main: createSvgElement('g'), mark: createSvgElement('g', { filter: shareMarkFilter() }) };
  for (const layer of Object.values(layers)) layer.setAttribute('stroke-linejoin', 'round');
  body.append(layers.main, layers.mark);
  svg.append(body);

  let icon = null;
  let pickedColor = null;
  let colors = null; // for each layer { from, to }, both [red, green, blue]
  let meltDrag = getMeltDrag(0.5);
  let isPlaying = false;

  // pieces belong to the icon on screen. leaving are left over from the one before, and
  // sink into the nearest piece.
  let pieces = [];
  let leaving = [];

  const morphing = createSpring(); // 0 is the old icon, 1 the new one
  const tinting = createSpring(); // the same for the colors
  const wobble = createSpring();
  const tilt = createSpring();
  let timers = [];

  function show(newIcon, { instant = false } = {}) {
    if (newIcon === icon) return;
    const oldPieces = [...pieces, ...leaving].map((piece) => ({ ...piece, from: getCurrentOutline(piece) }));
    const isFirst = icon === null;
    icon = newIcon;
    isPlaying = false;
    clearTimers();
    mixColors();

    const changes = Object.keys(layers).map((layer) => matchPieces(layer, oldPieces));
    pieces = changes.flatMap((change) => change.pieces);
    leaving = changes.flatMap((change) => change.leaving);
    restart(morphing);

    if (instant || isFirst || prefersReducedMotion.matches) {
      finishNow();
      return;
    }
    wobble.speed -= STRETCH_KICK;
    playOnce(PLAY_AFTER);
    loop.start();
  }

  // Gives every part of the new icon an old piece to grow out of.
  function matchPieces(layer, allOldPieces) {
    const oldPieces = allOldPieces.filter((piece) => piece.layer === layer);
    const oldOutlines = oldPieces.map((piece) => piece.from);
    const unused = [...oldPieces];

    const parts = icon.parts.filter((part) => Boolean(part.top) === (layer === 'mark'));
    const newPieces = parts.map((part) => {
      const piece = createPiece(part, layer);
      const nearest = findNearest(piece.outline, unused.map((old) => old.from));
      if (nearest >= 0) {
        const [match] = unused.splice(nearest, 1);
        return { ...piece, element: match.element, from: match.from };
      }

      // None left. The body pinches off its nearest old piece. Marks grow from a dot.
      const element = createSvgElement('polygon');
      layers[layer].append(element);
      const canPinch = layer === 'main' && oldPieces.length > 0;
      const from = canPinch
        ? oldOutlines[findNearest(piece.outline, oldOutlines)]
        : shrinkOutline(piece.outline);
      return { ...piece, element, from };
    });

    const newOutlines = newPieces.map((piece) => piece.outline);
    const leavingPieces = unused.map(({ element, from }) => ({
      layer,
      element,
      from,
      home: layer === 'main' ? newPieces[findNearest(from, newOutlines)] : null,
    }));
    return { pieces: newPieces, leaving: leavingPieces };
  }

  function getCurrentOutline(piece) {
    return blendOutlines(piece.from, getGoalOutline(piece), morphing.position);
  }

  // Where a piece is heading right now, with the icon's own motion included.
  function getGoalOutline(piece) {
    if (piece.home) return getGoalOutline(piece.home); // hides inside its new home
    if (piece.home === null) return shrinkOutline(piece.from);
    return getOutline(piece.kind, getNumbers(piece, icon.turn ?? 0), piece.round, piece.plan);
  }

  function setColor(color) {
    if (color === pickedColor) return;
    pickedColor = color;
    mixColors();
    if (prefersReducedMotion.matches) {
      finishNow();
      return;
    }
    wobble.speed -= STRETCH_KICK;
    loop.start();
  }

  // Starts mixing from the colors on screen now to the ones the icon should have.
  function mixColors() {
    const look = recolorIcon(icon, pickedColor ?? icon.color);
    const goals = { main: toRgb(look.color), mark: toRgb(look.mark ?? look.color) };
    const now = colors && { main: getCurrentColor('main'), mark: getCurrentColor('mark') };
    colors = {
      main: { from: now?.main ?? goals.main, to: goals.main },
      mark: { from: now?.mark ?? goals.mark, to: goals.mark },
    };
    restart(tinting);
  }

  function getCurrentColor(layer) {
    const { from, to } = colors[layer];
    // The spring can bounce past the end, but a color should not.
    const progress = Math.min(1, Math.max(0, tinting.position));
    return from.map((channel, i) => Math.round(channel + (to[i] - channel) * progress));
  }

  function setGoo(goo) {
    layers.main.setAttribute('filter', shareGooFilter(goo));
    meltDrag = getMeltDrag(goo);
  }

  // Stretches and lets go by itself, starting after delay milliseconds.
  function playOnce(delay = 0) {
    clearTimers();
    later(delay, () => movePieces(true));
    later(delay + PLAY_TIME, () => movePieces(false));
  }

  function play() {
    clearTimers();
    movePieces(true);
  }

  function stop() {
    clearTimers();
    movePieces(false);
  }

  // Called when the mouse is pressed on a blob that is already playing.
  function squeeze() {
    clearTimers();
    setStretchTarget(0);
    wobble.speed += SQUASH_KICK;
    animate();
  }

  function movePieces(shouldPlay) {
    isPlaying = shouldPlay;
    if (icon.onName) {
      // The pieces burst apart for a moment, then settle as the other drawing.
      for (const piece of pieces) piece.switching.target = shouldPlay ? 1 : 0;
      setStretchTarget(1);
      later(BURST_TIME, () => {
        setStretchTarget(0);
        animate();
      });
    } else {
      setStretchTarget(shouldPlay ? 1 : 0);
    }
    wobble.speed += shouldPlay ? STRETCH_KICK : SQUASH_KICK;
    if (!shouldPlay) tilt.speed += icon.swing ?? 0;
    animate();
  }

  function setStretchTarget(target) {
    for (const piece of pieces) piece.stretching.target = target;
  }

  function animate() {
    if (prefersReducedMotion.matches) finishNow();
    else loop.start();
  }

  // Skips to the end of every change. Reduced motion always comes here: an icon with two
  // drawings changes at once, and the others dim while they play.
  function finishNow() {
    for (const piece of pieces) {
      piece.stretching.position = 0;
      piece.switching.position = piece.switching.target;
    }
    morphing.position = 1;
    tinting.position = 1;
    wobble.speed = 0;
    tilt.speed = 0;
    removeLeaving();
    body.style.opacity = isPlaying && !icon.onName ? DIMMED : 1;
    draw();
  }

  const loop = createAnimationLoop((seconds) => {
    // Move every spring first. Stopping at the first busy one would freeze the rest.
    const resting = pieces.map((piece) => moveShape(piece, meltDrag, seconds));
    resting.push(moveSpring(wobble, WOBBLE.stiffness, WOBBLE.drag, seconds));
    resting.push(moveSpring(tilt, TILT.stiffness, TILT.drag, seconds));
    resting.push(moveSpring(tinting, MORPH.stiffness, MORPH.drag, seconds));
    const isMorphDone = moveSpring(morphing, MORPH.stiffness, MORPH.drag, seconds);
    if (isMorphDone) removeLeaving();
    draw();
    return isMorphDone && resting.every(Boolean);
  });

  function removeLeaving() {
    for (const piece of leaving) piece.element.remove();
    leaving = [];
  }

  function draw() {
    for (const piece of [...pieces, ...leaving]) writeOutline(piece.element, getCurrentOutline(piece));
    for (const [name, layer] of Object.entries(layers)) {
      const color = `rgb(${getCurrentColor(name).join(' ')})`;
      layer.setAttribute('fill', color);
      layer.setAttribute('stroke', color);
    }
    body.setAttribute('transform', getBodyTransform(wobble.position, tilt.position));
  }

  function later(milliseconds, action) {
    timers.push(setTimeout(action, milliseconds));
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  setGoo(0.5);
  return { show, setColor, setGoo, playOnce, play, stop, squeeze };
}

function createPiece(part, layer) {
  const kind = getKind(part);
  const plan = kind === 'poly' ? planPoly(part.poly) : null;
  const outline = getOutline(kind, part[kind], part.round, plan);
  return { ...createMovingShape(part, kind), layer, round: part.round, plan, outline };
}

// From 0 to 1 again, starting from standing still.
function restart(spring) {
  spring.position = 0;
  spring.speed = 0;
  spring.target = 1;
}
