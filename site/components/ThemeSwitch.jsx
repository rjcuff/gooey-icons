import { useEffect, useRef, useState } from 'react';
import { createGooeyIcon, GooeySun } from 'gooey-icons';

const LEVEL = 0.4375; // this much blur or more counts as goo

// How a blurred edge goes from 0 to 1, and how much a place counts for the ones next to it.
const [TABLE_REACH, TABLE_DETAIL] = [12, 512];
const FADE = createTable((distance) => 1 / (1 + Math.exp(-1.5976 * distance - 0.07056 * distance ** 3)));
const BELL = createTable((distance) => Math.exp(distance ** 2 / -2) / Math.sqrt(2 * Math.PI));

const LOOK = { middle: 42, soft: 7, depth: 5 };

// Light and dark. The thumb stretches while it travels, and lets go of the other side late.
export function ThemeSwitch({ startsDark = false, onChange }) {
  const [isDark, setIsDark] = useState(startsDark);
  const gooBox = useRef(null);
  const goo = useRef(null);
  const [start] = useState(() => {
    const way = startsDark ? 1 : 0;
    return { first: way, second: way, third: way, last: way };
  });
  const [[side, top]] = useState(() => drawGoo(getBlobs(start), LOOK));

  useEffect(() => {
    goo.current = createGoo(gooBox.current, getBlobs, LOOK, start);
    return () => goo.current.stop();
  }, [start]);

  function toggle() {
    setIsDark(!isDark);
    // The first one leaves at once, the others stay behind, and that stretches the thumb.
    const way = isDark ? 0 : 1;
    goo.current.move({ first: way }, 380, easeFirst);
    goo.current.move({ second: way }, 310, easeSecond);
    goo.current.move({ third: way }, 340, easeThird);
    goo.current.move({ last: way }, 380, easeLast);
    onChange?.(!isDark);
  }

  return (
    <button
      type="button"
      role="switch"
      className="gooey-theme"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={toggle}
    >
      <style>{css}</style>
      <svg className="goo" ref={gooBox} aria-hidden="true">
        <path className="side" d={side} />
        <path className="top" d={top} />
      </svg>
      <span className="icon">
        <span className="sun"><GooeySun size={42} color="#5c3b00" trigger="none" /></span>
        <span className="moon"><Crescent size={42} color="#5c3b00" trigger="none" /></span>
      </span>
    </button>
  );
}

// Our own moon, on a board of 64 x 64: along a big circle, and back along a smaller one.
const moonShape = [...createArc(32, 32, 20, -65, -335), ...createArc(43, 23, 15, 47, 223)];
const Crescent = createGooeyIcon({
  name: 'Moon',
  color: '#ffd21a',
  parts: [{ poly: moonShape, pull: moonShape, round: 5 }],
});

function createArc(centerX, centerY, radius, from, to) {
  return Array.from({ length: 13 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 12) * Math.PI) / 180;
    return [centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
  }).flat();
}

const easeFirst = createEase(0.34, 1.2, 0.64, 1); // a little too far, then back
const easeSecond = createEase(0.35, 0.1, 0.35, 1);
const easeThird = createEase(0.4, 0.1, 0.3, 1);
const easeLast = createEase(0.45, 0.15, 0.25, 1);

// Four circles on top of each other, on their way from one side to the other, 84px further.
function getBlobs({ first, second, third, last }) {
  const createCircle = (way, radius) => ({ x: 42 + 84 * way, wide: radius, tall: radius, end: radius });
  return [createCircle(first, 34), createCircle(second, 25.5), createCircle(third, 22), createCircle(last, 27)];
}

// Goo without a blur filter. A filter works on every pixel of every frame, which is too much
// for a phone. Here all blobs lie on one line, so it is enough to know how tall the blurred
// shape is at each place along that line. That gives the same outline as two plain paths.
//
//   getBlobs   turns the moving numbers into a list of { x, wide, tall, end }: the middle, half
//              the width, half the height, and how long the round ends are
//   look       middle is the height of that line, soft is how far goo reaches, depth is the
//              dark side at the bottom
function createGoo(svg, getBlobs, look, start) {
  const values = { ...start };
  const moves = {};
  let frame = 0;

  // Goes by the clock, so on a slow phone it is less fine but never slower.
  function step(now) {
    frame = 0;
    for (const [name, { from, to, begin, time, ease }] of Object.entries(moves)) {
      const part = Math.min(1, Math.max(0, (now - begin) / time));
      values[name] = from + (to - from) * ease(part);
      if (part === 1) delete moves[name];
    }
    const paths = drawGoo(getBlobs(values), look);
    paths.forEach((path, i) => svg.querySelectorAll('path')[i].setAttribute('d', path));
    if (Object.keys(moves).length > 0) requestStep();
  }

  function requestStep() {
    if (!frame) frame = requestAnimationFrame(step);
  }

  return {
    // From wherever it is now, also halfway through another move.
    move(targets, time, ease = spring, delay = 0) {
      const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (const [name, to] of Object.entries(targets)) {
        if (values[name] === to && !moves[name]) continue; // already there
        moves[name] = { from: values[name], to, begin: performance.now() + delay, time: isCalm ? 1 : time, ease };
      }
      requestStep();
    },
    set(newValues) {
      for (const name of Object.keys(newValues)) delete moves[name];
      Object.assign(values, newValues);
      requestStep();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

// Returns two paths: the whole shape for the dark side, and the top that lies on it.
// It runs on every frame, so it uses plain loops, and tables instead of Math.exp.
function drawGoo(blobs, { middle, soft, depth }) {
  const first = Math.min(...blobs.map(({ x, wide }) => x - wide));
  const last = Math.max(...blobs.map(({ x, wide }) => x + wide));
  const highest = Math.max(...blobs.map(({ tall }) => tall)) + soft;
  const reach = soft * 3; // further away than this, blur is nothing

  const start = Math.floor((first - reach) / 2) * 2 + 1;
  const columns = []; // how tall the blobs are, every 2px
  for (let x = start; x < last + reach; x += 2) {
    let tall = 0;
    for (const blob of blobs) tall = Math.max(tall, getTallness(blob, x));
    columns.push(tall);
  }

  // How much blur there is at x, and y above the line. From 0 to 1.
  function getBlur(x, y) {
    const from = Math.max(0, Math.ceil((x - reach - start) / 2));
    const to = Math.min(columns.length - 1, Math.floor((x + reach - start) / 2));
    let sum = 0;
    for (let i = from; i <= to; i += 1) {
      const tall = columns[i];
      if (tall === 0) continue;
      const height = lookUp(FADE, (tall + y) / soft) + lookUp(FADE, (tall - y) / soft) - 1;
      sum += height * lookUp(BELL, (start + i * 2 - x) / soft);
    }
    return (sum * 2) / soft;
  }
  const getMiddleBlur = (x) => getBlur(x, 0);

  let side = '';
  let top = '';
  let left = null; // where the piece of goo we are in begins
  for (let x = first - soft * 2; x < last + soft * 2; x += 4) {
    const isGoo = getMiddleBlur(x) >= LEVEL;
    if (left === null && isGoo) left = findEdge(x, x - 4, getMiddleBlur);
    if (left === null || isGoo) continue;
    const right = findEdge(x - 4, x, getMiddleBlur);
    const upper = [[left, middle]];
    const lower = [[right, middle]];
    const lowerTop = [[right, middle]];
    const count = Math.round((right - left) / 7) + 12;
    for (let i = 1; i < count; i += 1) {
      // Closer together at the round ends.
      const pointX = left + ((right - left) * (1 - Math.cos((Math.PI * i) / count))) / 2;
      const height = findEdge(0, highest, (y) => getBlur(pointX, y));
      upper.push([pointX, middle - height]);
      lower.splice(1, 0, [pointX, middle + height]);
      lowerTop.splice(1, 0, [pointX, middle + Math.max(-height, height - depth)]);
    }
    side += drawSmooth([...upper, ...lower]);
    top += drawSmooth([...upper, ...lowerTop]);
    left = null;
  }
  return [side, top];
}

function getTallness({ x: center, wide, tall, end }, x) {
  const intoEnd = Math.abs(x - center) - (wide - end);
  if (intoEnd <= 0) return tall;
  return intoEnd < end ? tall * Math.sqrt(1 - (intoEnd / end) ** 2) : 0;
}

function createTable(getValue) {
  const size = TABLE_REACH * 2 * TABLE_DETAIL + 1;
  return Float32Array.from({ length: size }, (_, i) => getValue(i / TABLE_DETAIL - TABLE_REACH));
}

function lookUp(table, distance) {
  const near = Math.max(-TABLE_REACH, Math.min(TABLE_REACH, distance));
  return table[Math.round((near + TABLE_REACH) * TABLE_DETAIL)];
}

// Halves the way between a place in the goo and one outside it. The last bit is a straight line.
function findEdge(inside, outside, getValue) {
  let [near, far] = [inside, outside];
  for (let i = 0; i < 6; i += 1) {
    const half = (near + far) / 2;
    if (getValue(half) >= LEVEL) near = half;
    else far = half;
  }
  const [a, b] = [getValue(near), getValue(far)];
  return a > b ? near + ((far - near) * (a - LEVEL)) / (a - b) : near;
}

function drawSmooth(points) {
  const round = (number) => Math.round(number * 100) / 100;
  const print = (x, y) => `${round(x)} ${round(y)}`;
  const curves = points.map(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    return `Q${print(x, y)} ${print((x + nextX) / 2, (y + nextY) / 2)}`;
  });
  const [[x, y], [endX, endY]] = [points[0], points.at(-1)];
  return `M${print((x + endX) / 2, (y + endY) / 2)}${curves.join('')}Z`;
}

// Shoots a little past the end and comes back. The same curve as --spring in the CSS.
function spring(part) {
  const curve = [[0, 0], [0.07, 0.24], [0.2, 0.86], [0.31, 1.13], [0.36, 1.15], [0.53, 1.01], [0.63, 0.97], [0.82, 1], [1, 1]];
  const next = Math.max(1, curve.findIndex(([time]) => time >= part));
  const [[timeA, a], [timeB, b]] = [curve[next - 1], curve[next]];
  return a + ((b - a) * (part - timeA)) / (timeB - timeA);
}

// The same as cubic-bezier() in CSS.
function createEase(x1, y1, x2, y2) {
  const getPoint = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  return (part) => {
    let t = part;
    for (let i = 0; i < 12; i += 1) t += part - getPoint(x1, x2, t);
    return getPoint(y1, y2, t);
  };
}

const css = `
.gooey-theme {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  --arrive: cubic-bezier(0.34, 1.2, 0.64, 1); /* a little too far, then back */
  --way: 0px; /* how far the thumb is from the left */
  position: relative;
  width: 168px;
  height: 84px;
  border-radius: 50px;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  background: #dfe6f2;
  transition: background-color 300ms;
}
.gooey-theme[aria-checked=true] { --way: 84px; background: #2c2c36; }
.gooey-theme:focus-visible { outline: 3px solid #ffc61a; outline-offset: 5px; }

.gooey-theme .goo { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; transition: scale 450ms var(--spring); }
.gooey-theme:active .goo { scale: 1.02 0.9; transition-duration: 100ms; }
.gooey-theme .side { fill: #c79315; }
.gooey-theme .top { fill: #ffc61a; }

.gooey-theme .icon {
  position: absolute;
  top: 18px;
  left: 21px;
  width: 42px;
  height: 42px;
  translate: var(--way);
  transition: translate 380ms var(--arrive);
}
/* Their own layers, so they are never redrawn together with the goo. */
.gooey-theme .icon, .gooey-theme .sun, .gooey-theme .moon { will-change: transform; }
.gooey-theme .sun, .gooey-theme .moon { position: absolute; inset: 0; transition: 250ms ease-out; transition-property: opacity, transform; }
.gooey-theme[aria-checked=true] .sun, .gooey-theme[aria-checked=false] .moon { opacity: 0; transform: rotate(90deg) scale(0.5); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-theme g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-theme .goo, .gooey-theme .icon { transition: none !important; }
  .gooey-theme .sun, .gooey-theme .moon { transform: none !important; }
  .gooey-theme:active .goo { scale: none; }
}
`;
