import { useEffect, useRef, useState } from 'react';
import { createIcon, heart } from 'gooey-icons/vanilla';

const LEVEL = 0.4375; // this much blur or more counts as goo

// How a blurred edge goes from 0 to 1, and how much a place counts for the ones next to it.
const [TABLE_REACH, TABLE_DETAIL] = [12, 512];
const FADE = createTable((distance) => 1 / (1 + Math.exp(-1.5976 * distance - 0.07056 * distance ** 3)));
const BELL = createTable((distance) => Math.exp(distance ** 2 / -2) / Math.sqrt(2 * Math.PI));

const LOOK = { middle: 34, soft: 7, depth: 5 };

// A like button. The count is its own blob of goo: it pinches off, and melts back.
export function LikeButton({ count = 128, onChange }) {
  const [isLiked, setIsLiked] = useState(false);
  const iconBox = useRef(null);
  const number = useRef(null);
  const icon = useRef(null);
  const timer = useRef(0);
  const gooBox = useRef(null);
  const goo = useRef(null);
  const [start] = useState(() => ({ ...TOGETHER, width: 106 + String(count).length * 12 })); // a guess
  const [side, top] = drawGoo(getBlobs(start), LOOK);

  useEffect(() => {
    const hoverArea = iconBox.current.closest('button');
    icon.current = createIcon(iconBox.current, heart, { size: 34, color: 'currentColor', hoverArea });
    goo.current = createGoo(gooBox.current, getBlobs, LOOK, start);
    // The real width comes from the browser, now and whenever it changes.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) goo.current.set({ width: entry.contentRect.width });
    });
    observer.observe(hoverArea);
    return () => {
      clearTimeout(timer.current);
      goo.current.stop();
      observer.disconnect();
      icon.current.destroy();
    };
  }, [start]);

  function toggle() {
    setIsLiked(!isLiked);
    onChange?.(!isLiked);
    icon.current.playOnce();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    letGo(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(letGo, 240, false);
  }

  // The count lets go, and the button squashes a little from the kick.
  function letGo(isApart) {
    goo.current.move({ drop: isApart ? 30 : 0 }, isApart ? 380 : 500);
    goo.current.move({ squash: isApart ? 1 : 0 }, 500);
    number.current.classList.toggle('apart', isApart);
  }

  const total = isLiked ? count + 1 : count;
  return (
    <button
      type="button"
      className="gooey-like"
      aria-pressed={isLiked}
      aria-label={`Like, ${total} so far`}
      onClick={toggle}
    >
      <style>{css}</style>
      <svg className="goo" ref={gooBox} aria-hidden="true">
        <path className="side" d={side} suppressHydrationWarning />
        <path className="top" d={top} suppressHydrationWarning />
      </svg>
      <span className="icon" ref={iconBox} />
      <span className="number" ref={number}>
        <span className="strip">
          <span>{count}</span>
          <span>{count + 1}</span>
        </span>
      </span>
    </button>
  );
}

const TOGETHER = { drop: 0, squash: 0 };

function getBlobs({ width, drop, squash }) {
  const [wide, tall] = [1 - 0.06 * squash, 1 + 0.05 * squash];
  const dropWide = (width - 66) / 2;
  return [
    { x: 36, wide: 36 * wide, tall: 34 * tall, end: 34 * wide },
    { x: 66 + dropWide + drop, wide: dropWide, tall: 26, end: Math.min(26, dropWide) },
  ];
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

const css = `
.gooey-like {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  --color: #34343a;
  --side: #292630;
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 68px;
  border: 0;
  padding: 0;
  background: none;
  color: #ff4f7e;
  font: 800 20px/28px system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-like[aria-pressed=true] { --color: #f0255a; --side: #bb1b4a; color: #fff; }
.gooey-like:focus-visible { outline: 3px solid currentColor; outline-offset: 6px; border-radius: 40px; }

.gooey-like .goo { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; transition: transform 450ms var(--spring); }
.gooey-like:active .goo { transform: scale(1.05, 0.88); transition-duration: 100ms; }
.gooey-like path { transition: fill 200ms; }
.gooey-like .side { fill: var(--side); }
.gooey-like .top { fill: var(--color); }

/* Their own layers, so they are never redrawn together with the goo. */
.gooey-like .icon, .gooey-like .number { will-change: transform; }
.gooey-like .icon { position: relative; display: grid; place-items: center; width: 72px; height: 62px; }
.gooey-like .number {
  position: relative;
  height: 28px;
  margin-bottom: 5px;
  padding: 0 20px 0 14px;
  overflow: hidden;
  color: #fff;
  font-variant-numeric: tabular-nums;
  transition: transform 500ms var(--spring);
}
.gooey-like .strip { display: grid; transition: transform 300ms cubic-bezier(0.23, 1, 0.32, 1); }
.gooey-like[aria-pressed=true] .strip { transform: translateY(-50%); }

.gooey-like .number.apart { transform: translateX(30px); transition-duration: 380ms; }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-like g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-like * { transition-property: fill; }
  .gooey-like:active .goo { transform: none; }
}
`;
