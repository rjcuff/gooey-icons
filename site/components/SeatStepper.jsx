import { useEffect, useRef, useState } from 'react';
import { GooeyUser } from 'gooey-icons';

const DROP_TIME = 200; // ms from the button to the number

const LEVEL = 0.4375; // this much blur or more counts as goo

// How a blurred edge goes from 0 to 1, and how much a place counts for the ones next to it.
const [TABLE_REACH, TABLE_DETAIL] = [12, 512];
const FADE = createTable((distance) => 1 / (1 + Math.exp(-1.5976 * distance - 0.07056 * distance ** 3)));
const BELL = createTable((distance) => Math.exp(distance ** 2 / -2) / Math.sqrt(2 * Math.PI));

const BUTTON_WAY = 92; // from the middle of the number to the middle of a button
const LOOK = { middle: 24, soft: 5, depth: 4 };
const STILL = { swell: 0, shake: 0, drop0: 0, drop1: 0, drop2: 0 };
const [SIDE, TOP] = drawGoo(getBlobs(STILL), LOOK);

// How many seats, and what that costs. Plus sends a drop into the number and the person hops.
// Minus takes one out, and they duck.
export function SeatStepper({ start = 3, min = 1, max = 9, price = 12, onChange }) {
  const [seats, setSeats] = useState(start);
  const person = useRef(null);
  const gooBox = useRef(null);
  const goo = useRef(null);
  const presses = useRef(0);
  const timer = useRef(0);

  // Every press gives these springs a push. A new one adds to the last, so nothing starts over.
  const push = useSprings({
    hop: (hop) => {
      const lift = Math.max(0, hop); // below zero it squashes instead
      person.current.style.transform = `translateY(${-lift}px) scale(${1 - hop * 0.016}, ${1 + hop * 0.022})`;
    },
    swell: (swell) => goo.current.set({ swell }),
    shake: (shake) => {
      person.current.style.rotate = `${shake * 1.6}deg`;
      goo.current.set({ shake });
    },
  });

  useEffect(() => {
    goo.current = createGoo(gooBox.current, getBlobs, LOOK, STILL);
    return () => {
      clearTimeout(timer.current);
      goo.current.stop();
    };
  }, []);

  function press(way) {
    const total = seats + way;
    if (total < min || total > max) {
      push('shake', way * 170);
      return;
    }
    const isMore = way > 0;
    push('hop', isMore ? 260 : -190);
    if (isMore) {
      person.current.firstChild.dispatchEvent(new MouseEvent('click')); // plays the icon
      timer.current = setTimeout(push, DROP_TIME, 'swell', 190);
    } else {
      push('swell', -130);
    }
    sendDrop(isMore);
    setSeats(total);
    onChange?.(total);
  }

  // From the button into the number, or the other way around. It stays hidden there.
  function sendDrop(isMore) {
    const drop = `drop${presses.current % 3}`; // three can be on their way at the same time
    presses.current += 1;
    goo.current.set({ [drop]: isMore ? BUTTON_WAY : 0 });
    goo.current.move({ [drop]: isMore ? 0 : -BUTTON_WAY }, 260, easeDrop);
  }

  const numbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div className="gooey-seats" role="group" aria-label="Seats">
      <style>{css}</style>
      <div className="seats-top">
        <span className="seats-person" ref={person}>
          <GooeyUser size={28} color="#7a45fb" trigger="click" />
        </span>
        <span>Seats</span>
        <span className="seats-price">${seats * price} a month</span>
      </div>
      <div className="seats-row">
        <svg className="seats-goo" ref={gooBox} aria-hidden="true">
          <path className="seats-side" d={SIDE} suppressHydrationWarning />
          <path className="seats-face" d={TOP} suppressHydrationWarning />
        </svg>
        <button type="button" aria-label="Fewer seats" aria-disabled={seats === min} onClick={() => press(-1)}>
          <span className="seats-sign" />
        </button>
        {/* All numbers in one column. It rolls up for more and down for fewer. */}
        <span className="seats-window" aria-hidden="true">
          <span className="seats-column" style={{ transform: `translateY(${(min - seats) * 44}px)` }}>
            {numbers.map((number) => <span key={number}>{number}</span>)}
          </span>
        </span>
        <button type="button" aria-label="More seats" aria-disabled={seats === max} onClick={() => press(1)}>
          <span className="seats-sign plus" />
        </button>
      </div>
      <span className="seats-status" role="status">
        {seats} {seats === 1 ? 'seat' : 'seats'}{seats === max && ', the most you can have'}
      </span>
    </div>
  );
}

// Springs that rest at 0. Returns push(name, speed). The draw functions get the new value on
// every frame, until all springs are still again.
function useSprings(draw) {
  const springs = useRef({});
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function run(lastTime) {
    frame.current = requestAnimationFrame((time) => {
      let isMoving = false;
      for (const [name, spring] of Object.entries(springs.current)) {
        for (let i = 0; i < Math.min(time - lastTime, 50); i++) {
          spring.speed += (spring.value * -620 - spring.speed * 20) / 1000;
          spring.value += spring.speed / 1000;
        }
        const isStill = Math.abs(spring.value) < 0.05 && Math.abs(spring.speed) < 2;
        if (isStill) Object.assign(spring, { value: 0, speed: 0 });
        else isMoving = true;
        draw[name](spring.value);
      }
      frame.current = 0;
      if (isMoving) run(time);
    });
  }

  return function push(name, speed) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    springs.current[name] ??= { value: 0, speed: 0 };
    const spring = springs.current[name];
    spring.speed = Math.max(-320, Math.min(320, spring.speed + speed)); // ten fast presses stay a hop
    if (!frame.current) run(performance.now());
  };
}

const easeDrop = createEase(0.45, 0, 0.3, 1);

// The two buttons, the number between them, and the drops.
function getBlobs({ swell, shake, ...drops }) {
  const [wider, taller] = [1 + swell * 0.01, 1 + swell * 0.014];
  return [
    { x: 24, wide: 24, tall: 24, end: 24 },
    { x: 116 + shake, wide: 48 * wider, tall: 24 * taller, end: 24 * wider },
    { x: 208, wide: 24, tall: 24, end: 24 },
    ...Object.values(drops).map((way) => ({ x: 116 + way, wide: 15, tall: 15, end: 15 })),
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
.gooey-seats {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  box-sizing: border-box;
  width: 256px;
  padding: 14px 12px 16px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/28px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-seats .seats-top { display: flex; align-items: center; gap: 8px; margin: 0 6px 10px; }
.gooey-seats .seats-price { margin-left: auto; color: #5f626e; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.gooey-seats .seats-row { position: relative; display: flex; justify-content: space-between; height: 48px; color: #fff; }

.gooey-seats .seats-goo { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.gooey-seats .seats-side { fill: #5f33ce; }
.gooey-seats .seats-face { fill: #7a45fb; }

.gooey-seats .seats-person { height: 28px; transform-origin: 50% 90%; pointer-events: none; will-change: transform; }
.gooey-seats .seats-person svg { display: block; }

.gooey-seats button { position: relative; display: grid; place-items: center; width: 48px; height: 44px; border-radius: 50%; border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent; }
.gooey-seats button .seats-sign { transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms; }
.gooey-seats button:active .seats-sign { transform: scale(0.8); }
.gooey-seats button:focus-visible { outline: 2px solid #17171a; outline-offset: 3px; }
.gooey-seats .seats-sign, .gooey-seats .seats-sign.plus::after { width: 16px; height: 4px; border-radius: 2px; background: #fff; transition: opacity 150ms; }
.gooey-seats .seats-sign.plus::after { content: ""; display: block; transform: rotate(90deg); }
.gooey-seats button[aria-disabled=true] .seats-sign { opacity: 0.5; }

.gooey-seats .seats-window { position: absolute; inset: 0 70px 4px; overflow: hidden; font-size: 22px; line-height: 44px; text-align: center; font-variant-numeric: tabular-nums; pointer-events: none; }
.gooey-seats .seats-column { display: block; transition: transform 300ms cubic-bezier(0.25, 1.2, 0.4, 1); }
.gooey-seats .seats-column > span { display: block; }
.gooey-seats .seats-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-seats g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-seats .seats-column { transition: none; }
}
`;
