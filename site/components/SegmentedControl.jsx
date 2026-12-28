import { useEffect, useId, useRef, useState } from 'react';
import { GooeyChart } from 'gooey-icons';

const PERIODS = [
  { name: 'Day', value: '8,204' },
  { name: 'Week', value: '51,930' },
  { name: 'Month', value: '214,660' },
];

const TRAY_WIDTH = 240;
const GAP = 4; // around the thumb
const MAX_STRETCH = 1.35; // however far it goes, the thumb never gets longer than this

// Pick one of a few. The thumb goes there as one drop of goo: longer and thinner while it is
// fast, with a tail that melts back when it lands.
export function SegmentedControl({ title = 'Steps', options = PERIODS, onChange }) {
  const [picked, setPicked] = useState(0);
  const tray = useRef(null);
  const thumb = useRef(null);
  const side = useRef(null);
  const spring = useRef({ position: 0, speed: 0 }); // lives on, so you can turn around midway
  const width = (TRAY_WIDTH - 2 * GAP) / options.length;
  const id = `goo${useId().replace(/\W/g, '')}`;

  useEffect(() => {
    const target = picked * width;
    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCalm) spring.current = { position: target, speed: 0 };
    let frame = 0;
    let lastTime = performance.now();

    function move(time) {
      const isThere = stepSpring(spring.current, target, Math.min(time - lastTime, 50));
      lastTime = time;
      const shape = drawThumb(spring.current, width);
      thumb.current.style.clipPath = shape;
      side.current.style.clipPath = shape;
      if (!isThere) frame = requestAnimationFrame(move);
    }
    move(lastTime);
    return () => cancelAnimationFrame(frame);
  }, [picked, width]);

  function pick(index) {
    if (index === picked) return;
    setPicked(index);
    onChange?.(options[index]);
  }

  // Dragging picks whatever is under the finger.
  function drag(event) {
    if (event.buttons !== 1) return;
    const box = tray.current.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * options.length);
    pick(Math.max(0, Math.min(options.length - 1, index)));
  }

  const firstShape = drawThumb({ position: 0, speed: 0 }, width);
  return (
    <div className="gooey-segments" style={{ '--count': options.length }}>
      <style>{css}</style>
      <div className="segments-top">
        <GooeyChart size={28} color="#0fa968" trigger="none" />
        <span id={`${id}-title`}>{title}</span>
        <span className="segments-value" key={picked} role="status">{options[picked].value}</span>
      </div>
      <div
        ref={tray}
        className="segments-tray"
        role="radiogroup"
        aria-labelledby={`${id}-title`}
        onPointerMove={drag}
      >
        {options.map(({ name }, i) => (
          <label key={name}>
            <input type="radio" name={id} value={name} checked={i === picked} onChange={() => pick(i)} />
            {name}
          </label>
        ))}
        {/* The same words in white on green. Only the part in the shape of the thumb shows, so
            a letter turns white exactly where the goo is. */}
        <span ref={side} className="segments-side" style={{ clipPath: firstShape }} aria-hidden="true" />
        <span ref={thumb} className="segments-thumb" style={{ clipPath: firstShape }} aria-hidden="true">
          {options.map(({ name }) => <span key={name}>{name}</span>)}
        </span>
      </div>
    </div>
  );
}

// Moves the spring a few milliseconds on. Says true when it has arrived.
function stepSpring(spring, target, time) {
  for (let i = 0; i < time; i++) {
    const pull = (target - spring.position) * 480 - spring.speed * 38;
    spring.speed += pull / 1000;
    spring.position += spring.speed / 1000;
  }
  const isThere = Math.abs(target - spring.position) < 0.1 && Math.abs(spring.speed) < 4;
  if (isThere) Object.assign(spring, { position: target, speed: 0 });
  return isThere;
}

// The outline of the thumb: a pill at rest, a drop with a thin tail when it is fast.
function drawThumb({ position, speed }, width) {
  const hurry = Math.min(1, Math.abs(speed) / 1300);
  const length = width * (1 + (MAX_STRETCH - 1) * hurry);
  const front = 18 - 2 * hurry; // half of its height there
  const tail = 18 - 8 * hurry;
  const [left, right] = speed < 0 ? [front, tail] : [tail, front];
  const center = GAP + position + width / 2;
  const start = Math.max(GAP, center - length / 2); // it stays inside the tray
  const end = Math.min(TRAY_WIDTH - GAP, center + length / 2);
  const middle = (start + end) / 2;
  const y = 22;
  return `path("${[
    `M ${start + left} ${y - left}`,
    `C ${middle} ${y - left} ${middle} ${y - right} ${end - right} ${y - right}`,
    `A ${right} ${right} 0 0 1 ${end - right} ${y + right}`,
    `C ${middle} ${y + right} ${middle} ${y + left} ${start + left} ${y + left}`,
    `A ${left} ${left} 0 0 1 ${start + left} ${y - left} Z`,
  ].join(' ')}")`;
}

const css = `
.gooey-segments {
  box-sizing: border-box;
  width: 264px;
  padding: 14px 12px 16px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/28px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-segments .segments-top { display: flex; align-items: center; gap: 8px; margin: 0 6px 10px; }
.gooey-segments .segments-value { margin-left: auto; font-variant-numeric: tabular-nums; animation: gooey-segments-roll 260ms cubic-bezier(0.2, 0.9, 0.3, 1); }
@keyframes gooey-segments-roll { from { opacity: 0; transform: translateY(10px); } }

.gooey-segments .segments-tray {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--count), 1fr);
  height: 48px;
  border-radius: 24px;
  background: #eceef4;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}
.gooey-segments label, .gooey-segments .segments-thumb > span { position: relative; display: grid; place-items: center; padding-bottom: 4px; font-size: 15px; }
.gooey-segments label { color: #565965; cursor: pointer; -webkit-tap-highlight-color: transparent; }

/* The dark side is the same shape, 4px lower. */
.gooey-segments .segments-side { position: absolute; inset: 4px 0 -4px; background: #07693f; pointer-events: none; }
.gooey-segments .segments-thumb { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--count), 1fr); background: #0b8f57; color: #fff; pointer-events: none; }
.gooey-segments input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.gooey-segments .segments-tray:has(:focus-visible) { outline: 2px solid #2f6bff; outline-offset: 2px; }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-segments g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-segments .segments-value { animation-name: gooey-segments-fade; }
  @keyframes gooey-segments-fade { from { opacity: 0; } }
}
`;
