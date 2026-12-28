import { useEffect, useRef, useState } from 'react';
import { GooeyCart } from 'gooey-icons';

const LEVEL = 0.4375; // this much blur or more counts as goo

// How a blurred edge goes from 0 to 1, and how much a place counts for the ones next to it.
const [TABLE_REACH, TABLE_DETAIL] = [12, 512];
const FADE = createTable((distance) => 1 / (1 + Math.exp(-1.5976 * distance - 0.07056 * distance ** 3)));
const BELL = createTable((distance) => Math.exp(distance ** 2 / -2) / Math.sqrt(2 * Math.PI));

const LOOK = { middle: 32, soft: 7, depth: 5 };
const EMPTY = { press: 0, fly0: 0, fly1: 0, fly2: 0, gulp: 0, room: 0 };
const steady = (part) => part;
const easeFly = createEase(0.5, 0, 0.6, 1);
const easeOut = createEase(0, 0, 0.58, 1);

// Each row is [when, sideways, wider, taller]. From inside the button to the middle of the cart:
const FLY = [[0, 0, 1, 1], [0.45, 42, 1.15, 0.85], [1, 80, 0.8, 0.8]];
// And the cart swallows it.
const GULP = [[0, 0, 1, 1], [0.3, 0, 1.12, 1.22], [0.6, 0, 1.06, 0.92], [0.8, 0, 0.98, 1.03], [1, 0, 1, 1]];

const [SIDE, TOP] = drawGoo(getBlobs(EMPTY), LOOK);

// Add to cart. A blob leaves the button, and the cart swallows it and grows.
export function AddToCartButton({ onAdd }) {
  const [count, setCount] = useState(0);
  const gooBox = useRef(null);
  const goo = useRef(null);

  useEffect(() => {
    goo.current = createGoo(gooBox.current, getBlobs, LOOK, EMPTY);
    return () => goo.current.stop();
  }, []);

  function add() {
    setCount(count + 1);
    onAdd?.();
    goo.current.move({ room: 1 }, 500, spring, 200); // makes room for the number
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fly = `fly${count % 3}`; // three can be on their way at the same time
    goo.current.set({ [fly]: 0, gulp: 0 });
    goo.current.move({ [fly]: 1 }, 380, steady);
    goo.current.move({ gulp: 1 }, 520, steady, 230);
  }

  function press(isDown) {
    if (isDown && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    goo.current.move({ press: isDown ? 1 : 0 }, isDown ? 100 : 450);
  }

  return (
    <>
      <button
        type="button"
        className="gooey-cart"
        aria-label="Add to cart"
        onClick={add}
        onPointerDown={() => press(true)}
        onPointerUp={() => press(false)}
        onPointerLeave={() => press(false)}
        onPointerCancel={() => press(false)}
        onKeyDown={(event) => event.key === ' ' && !event.repeat && press(true)}
        onKeyUp={(event) => event.key === ' ' && press(false)}
        onBlur={() => press(false)}
      >
        <style>{css}</style>
        <svg className="goo" ref={gooBox} aria-hidden="true">
          <path className="side" d={SIDE} suppressHydrationWarning />
          <path className="top" d={TOP} suppressHydrationWarning />
        </svg>
        <span className="word">Add to cart</span>
        <span className="icon"><GooeyCart size={34} color="#4a2c00" /></span>
        {count > 0 && <span className="number" key={count}>{count}</span>}
      </button>
      <span className="gooey-cart-status" role="status">{count > 0 && `${count} in cart`}</span>
    </>
  );
}

function getBlobs({ press, fly0, fly1, fly2, gulp, room }) {
  const [, , bellyWide, bellyTall] = getPose(GULP, gulp, easeOut);
  const flying = [fly0, fly1, fly2].filter((part) => part > 0 && part < 1).map((part) => {
    const [, x, wide, tall] = getPose(FLY, part, easeFly);
    return createBlob(120 + x, 20, 20, wide, tall);
  });
  return [
    createBlob(73, 73, 32, 1 + 0.05 * press, 1 - 0.14 * press),
    ...flying,
    // The cart is two circles. The second one slides out to make room for the number.
    createBlob(200, 32, 32, bellyWide, bellyTall),
    createBlob(200 + 27 * room, 32, 32),
  ];
}

function createBlob(x, halfWidth, radius, wider = 1, taller = 1) {
  return { x, wide: halfWidth * wider, tall: radius * taller, end: radius * wider };
}

// Where it is between two rows.
function getPose(rows, part, ease) {
  const next = Math.max(1, rows.findIndex(([when]) => when >= part));
  const [from, to] = [rows[next - 1], rows[next]];
  const between = ease((part - from[0]) / (to[0] - from[0]));
  return from.map((number, i) => number + (to[i] - number) * between);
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
.gooey-cart {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  width: 259px;
  height: 64px;
  color: #4a2c00;
  border: 0;
  padding: 0;
  background: none;
  font: 800 19px/1 system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-cart:focus-visible { outline: 3px solid #ffb30f; outline-offset: 6px; border-radius: 40px; }

.gooey-cart .goo { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.gooey-cart .side { fill: #c7840c; }
.gooey-cart .top { fill: #ffb30f; }

/* Their own layers, so they are never redrawn together with the goo. */
.gooey-cart .word, .gooey-cart .icon, .gooey-cart .number { will-change: transform; }
.gooey-cart .word { position: absolute; top: 20px; left: 0; width: 146px; text-align: center; }
.gooey-cart .icon { position: absolute; top: 13px; left: 182px; }
.gooey-cart .number { position: absolute; top: 20px; left: 216px; width: 34px; text-align: center; animation: gooey-cart-pop 350ms var(--spring) 230ms backwards; }
@keyframes gooey-cart-pop { from { opacity: 0; transform: translateY(12px) scale(0.6); } }

/* Only for screen readers */
.gooey-cart-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-cart g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-cart .number { animation: none; }
}
`;
