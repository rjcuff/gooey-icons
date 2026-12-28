import { useEffect, useRef, useState } from 'react';
import { GooeySound } from 'gooey-icons';

const TRACK_WIDTH = 232;
const MIDDLE = 22; // half of its height
const THUMB = 18; // half of the thumb
const BAR = 6; // half of the bar
const MAX_STRETCH = 1.35; // however fast you go, the thumb never gets longer than this

// A slider. The thumb is a drop of goo that gets longer the faster you go. Underneath is a
// normal range input, so keys and screen readers just work.
export function GooSlider({ label = 'Volume', start = 40, onChange }) {
  const [value, setValue] = useState(start);
  const icon = useRef(null);
  const goo = useRef(null);
  const side = useRef(null);
  const spring = useRef({ position: getPosition(start), speed: 0, target: 0, frame: 0 });

  // While you drag, the value changes many times a second. So one loop keeps running and only
  // gets a new target. A new loop for every change would never get to move.
  useEffect(() => {
    const thumb = spring.current;
    thumb.target = getPosition(value);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) thumb.position = thumb.target;
    if (thumb.frame) return;
    let lastTime = performance.now();

    function move(time) {
      const isThere = stepSpring(thumb, Math.min(time - lastTime, 50));
      lastTime = time;
      const shape = drawGoo(thumb);
      goo.current.style.clipPath = shape;
      side.current.style.clipPath = shape;
      thumb.frame = isThere ? 0 : requestAnimationFrame(move);
    }
    move(lastTime);
  }, [value]);

  useEffect(() => () => {
    cancelAnimationFrame(spring.current.frame);
    spring.current.frame = 0;
  }, []);

  function change(event) {
    const newValue = Number(event.target.value);
    setValue(newValue);
    onChange?.(newValue);
  }

  const firstShape = drawGoo({ position: getPosition(start), speed: 0 });
  const playIcon = () => icon.current.dispatchEvent(new MouseEvent('click'));
  return (
    <div className="gooey-slider">
      <style>{css}</style>
      <div className="slider-top">
        <GooeySound ref={icon} size={28} color={value === 0 ? '#a3a7b5' : '#2563f5'} trigger="click" />
        <span>{label}</span>
        <span className="slider-value" aria-hidden="true">{value === 0 ? 'Muted' : `${value}%`}</span>
      </div>
      <div className="slider-track">
        <span ref={side} className="slider-side" style={{ clipPath: firstShape }} />
        <span ref={goo} className="slider-goo" style={{ clipPath: firstShape }} />
        <input
          type="range"
          aria-label={label}
          aria-valuetext={value === 0 ? 'Muted' : `${value}%`}
          value={value}
          onChange={change}
          onPointerUp={playIcon}
        />
      </div>
    </div>
  );
}

// Where the middle of the thumb is for a value from 0 to 100.
function getPosition(value) {
  return THUMB + ((TRACK_WIDTH - 2 * THUMB) * value) / 100;
}

// Moves the spring a few milliseconds on. Says true when it has arrived.
function stepSpring(spring, time) {
  for (let i = 0; i < time; i++) {
    const pull = (spring.target - spring.position) * 1600 - spring.speed * 76;
    spring.speed += pull / 1000;
    spring.position += spring.speed / 1000;
  }
  const isThere = Math.abs(spring.target - spring.position) < 0.1 && Math.abs(spring.speed) < 4;
  if (isThere) Object.assign(spring, { position: spring.target, speed: 0 });
  return isThere;
}

// One outline for everything: the bar, and the thumb it flows into. Fast makes the thumb
// longer and thinner.
function drawGoo({ position, speed }) {
  const hurry = Math.min(1, Math.abs(speed) / 1300);
  const width = THUMB * (1 + (MAX_STRETCH - 1) * hurry); // half of it, like the height
  const height = THUMB - 3 * hurry;
  const x = Math.max(width, Math.min(TRACK_WIDTH - width, position)); // stays on the track
  const thumb = [
    `M ${x - width} ${MIDDLE}`,
    `A ${width} ${height} 0 0 1 ${x + width} ${MIDDLE}`,
    `A ${width} ${height} 0 0 1 ${x - width} ${MIDDLE} Z`,
  ];

  // The bar gets wider where it meets the thumb. Close to the left end there is no room for that.
  const joinX = x - width * 0.64;
  const joinY = height * 0.77;
  const neck = Math.max(0, Math.min(16, joinX - BAR));
  const barEnd = joinX - neck;
  const barStart = Math.min(BAR, barEnd);
  const bar = [
    `M ${barStart} ${MIDDLE - BAR}`,
    `L ${barEnd} ${MIDDLE - BAR}`,
    `C ${barEnd + neck * 0.5} ${MIDDLE - BAR} ${joinX - neck * 0.3} ${MIDDLE - joinY + neck * 0.25} ${joinX} ${MIDDLE - joinY}`,
    `L ${joinX} ${MIDDLE + joinY}`,
    `C ${joinX - neck * 0.3} ${MIDDLE + joinY - neck * 0.25} ${barEnd + neck * 0.5} ${MIDDLE + BAR} ${barEnd} ${MIDDLE + BAR}`,
    `L ${barStart} ${MIDDLE + BAR}`,
    `A ${BAR} ${BAR} 0 0 1 ${barStart} ${MIDDLE - BAR} Z`,
  ];
  return `path("${[...thumb, ...bar].join(' ')}")`;
}

const css = `
.gooey-slider {
  box-sizing: border-box;
  width: 264px;
  padding: 14px 16px 12px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/28px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-slider .slider-top { display: flex; align-items: center; gap: 8px; margin: 0 2px 6px; }
.gooey-slider .slider-value { margin-left: auto; font-variant-numeric: tabular-nums; }

.gooey-slider .slider-track { position: relative; width: 232px; height: 48px; }
.gooey-slider .slider-track::before { content: ""; position: absolute; inset: 16px 0 20px; border-radius: 6px; background: #e4e7ef; }
/* The dark side is the same shape, 4px lower. */
.gooey-slider .slider-side { position: absolute; inset: 4px 0 -4px; background: #1743ae; pointer-events: none; }
.gooey-slider .slider-goo { position: absolute; inset: 0; background: #2563f5; pointer-events: none; }

.gooey-slider input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; touch-action: pan-y; }
.gooey-slider input::-webkit-slider-thumb { width: 36px; height: 48px; }
.gooey-slider input::-moz-range-thumb { width: 36px; height: 48px; border: 0; }
.gooey-slider:has(:focus-visible) { outline: 2px solid #5b9bff; outline-offset: 3px; }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-slider g > g:empty { filter: none; }
`;
