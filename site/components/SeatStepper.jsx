import { useEffect, useId, useRef, useState } from 'react';
import { GooeyUser } from 'gooey-icons';

const DROP_TIME = 200; // ms from the button to the number

// How many seats, and what that costs. Plus sends a drop into the number and the person hops.
// Minus takes one out, and they duck.
export function SeatStepper({ start = 3, min = 1, max = 9, price = 12, onChange }) {
  const [seats, setSeats] = useState(start);
  const [drops, setDrops] = useState([]); // the last few on their way: { id, way }
  const person = useRef(null);
  const pill = useRef(null);
  const timer = useRef(0);
  const gooId = `goo${useId().replace(/\W/g, '')}`;

  // Every press gives these springs a push. A new one adds to the last, so nothing starts over.
  const push = useSprings({
    hop: (hop) => {
      const lift = Math.max(0, hop); // below zero it squashes instead
      person.current.style.transform = `translateY(${-lift}px) scale(${1 - hop * 0.016}, ${1 + hop * 0.022})`;
    },
    swell: (swell) => { pill.current.style.transform = `scale(${1 + swell * 0.01}, ${1 + swell * 0.014})`; },
    shake: (shake) => {
      person.current.style.rotate = `${shake * 1.6}deg`;
      pill.current.style.translate = `${shake}px`;
    },
  });

  useEffect(() => () => clearTimeout(timer.current), []);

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
    setDrops([...drops.slice(-2), { id: (drops.at(-1)?.id ?? 0) + 1, way: isMore ? 'more' : 'fewer' }]);
    setSeats(total);
    onChange?.(total);
  }

  const numbers = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  return (
    <div className="gooey-seats" role="group" aria-label="Seats">
      <style>{css}</style>
      <GooFilter id={gooId} />
      <div className="seats-top">
        <span className="seats-person" ref={person}>
          <GooeyUser size={28} color="#7a45fb" trigger="click" />
        </span>
        <span>Seats</span>
        <span className="seats-price">${seats * price} a month</span>
      </div>
      <div className="seats-row">
        <span className="seats-goo" style={{ filter: `url(#${gooId})` }}>
          <i className="seats-minus" />
          <i className="seats-pill" ref={pill} />
          <i className="seats-plus" />
          {drops.map(({ id, way }) => <i key={id} className={`seats-drop ${way}`} />)}
        </span>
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

// Blurs the blobs and makes the edge sharp again, so blobs that are close grow together.
// The darker copy below makes them look thick.
function GooFilter({ id }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="5" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="shape" />
        <feColorMatrix values=".78 0 0 0 0  0 .74 0 0 0  0 0 .82 0 0  0 0 0 1 0" result="side" />
        <feOffset in="shape" dy="-4" result="up" />
        <feComposite in="up" in2="shape" operator="in" result="top" />
        <feMerge><feMergeNode in="side" /><feMergeNode in="top" /></feMerge>
      </filter>
    </svg>
  );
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

.gooey-seats .seats-goo { position: absolute; inset: 0; }
.gooey-seats i { position: absolute; top: 0; height: 48px; background: #7a45fb; }
.gooey-seats .seats-minus, .gooey-seats .seats-plus { width: 48px; border-radius: 50%; }
.gooey-seats .seats-minus { left: 0; }
.gooey-seats .seats-plus { right: 0; }
.gooey-seats .seats-pill { left: 68px; right: 68px; border-radius: 24px; }
.gooey-seats .seats-drop { left: calc(50% - 15px); top: 9px; width: 30px; height: 30px; border-radius: 50%; }

/* A drop goes from the button into the number, or the other way around, and stays hidden there. */
.gooey-seats .seats-drop.more { animation: gooey-seats-drop 260ms cubic-bezier(0.45, 0, 0.3, 1); --from: 92px; }
.gooey-seats .seats-drop.fewer { animation: gooey-seats-drop 260ms cubic-bezier(0.45, 0, 0.3, 1); transform: translateX(-92px); }
@keyframes gooey-seats-drop { from { transform: translateX(var(--from, 0)); } }

.gooey-seats .seats-person { height: 28px; transform-origin: 50% 90%; pointer-events: none; }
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

@media (prefers-reduced-motion: reduce) {
  .gooey-seats .seats-drop { animation: none; }
  .gooey-seats .seats-column { transition: none; }
}
`;
