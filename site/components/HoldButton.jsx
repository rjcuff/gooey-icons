import { useEffect, useRef, useState } from 'react';
import { GooeyLike, GooeyRocket } from 'gooey-icons';

const HOLD_TIME = 1100; // ms. Also the time in the CSS.
const DONE_TIME = 1800;

// For things you should not do by accident: hold it, and goo fills the button.
export function HoldButton({ text = 'Hold to launch', doneText = 'Launched', onConfirm }) {
  const [phase, setPhase] = useState('resting'); // or 'holding' or 'done'
  const timer = useRef(0);

  useEffect(() => () => clearTimeout(timer.current), []);

  function changeLater(newPhase, time) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (newPhase === 'done') confirm();
      else setPhase(newPhase);
    }, time);
  }

  function confirm() {
    setPhase('done');
    onConfirm?.();
    changeLater('resting', DONE_TIME);
  }

  function hold() {
    if (phase !== 'resting') return;
    setPhase('holding');
    changeLater('done', HOLD_TIME);
  }

  function letGo() {
    if (phase !== 'holding') return;
    clearTimeout(timer.current);
    setPhase('resting');
  }

  function onKeyDown(event) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault(); // otherwise the page scrolls, or it counts as a click
    if (!event.repeat) hold();
  }

  // Screen readers and voice control can only click. Those clicks have no pointer behind them.
  function onClick(event) {
    if (event.detail === 0 && phase === 'resting') confirm();
  }

  return (
    <button
      type="button"
      className={`gooey-hold ${phase}`}
      aria-label={text}
      onPointerDown={(event) => event.button === 0 && hold()}
      onPointerUp={letGo}
      onPointerLeave={letGo}
      onPointerCancel={letGo}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={onKeyDown}
      onKeyUp={letGo}
      onBlur={letGo}
      onClick={onClick}
    >
      <style>{css}</style>
      <span className="hold-body"><HoldWords text={text} doneText={doneText} color="#ff5a1f" /></span>
      <span className="hold-goo"><HoldWords text={text} doneText={doneText} color="#ffffff" /></span>
      <span className="hold-status" role="status">{phase === 'done' && doneText}</span>
    </button>
  );
}

// The words are there twice: dark on the white body, and white in the goo. Each layer has one
// moving edge, so the words and the color behind them can never drift apart.
function HoldWords({ text, doneText, color }) {
  return (
    <>
      <span className="hold-words" aria-hidden="true">
        <span className="hold-icon"><GooeyRocket size={28} color={color} trigger="none" /></span>
        <span className="hold-text">{text}</span>
      </span>
      <span className="hold-words hold-done" aria-hidden="true">
        <span className="hold-icon"><GooeyLike size={28} color={color} trigger="none" /></span>
        <span className="hold-text">{doneText}</span>
      </span>
    </>
  );
}

const css = `
.gooey-hold {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  width: 212px;
  height: 60px;
  border-radius: 30px;
  color: #17171a;
  font: 650 16px/1 system-ui, sans-serif;
  letter-spacing: -0.01em;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-hold:focus-visible { outline: 2px solid #5b9bff; outline-offset: 3px; }

/* The front of the goo is a wavy line that goes from one shape to another. Every point on it
   moves at a steady speed, so it flows without shaking.
   The white body makes room for it, and ends 4px behind the front. White that stayed under the
   goo would shine through as a thin light line around the button. */
.gooey-hold .hold-body, .gooey-hold .hold-goo {
  position: absolute;
  inset: 0;
  border-radius: 30px;
  transition: clip-path 260ms cubic-bezier(0.23, 1, 0.32, 1);
}
.gooey-hold .hold-body {
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  clip-path: path("M 272 0 L -34 0 C -34 9 -8 9 -8 21 C -8 33 -26 31 -26 41 C -26 50 -38 52 -38 60 L 272 60 Z");
}
.gooey-hold .hold-goo {
  background: #ff5a1f;
  box-shadow: inset 0 -4px #cc4310;
  color: #fff;
  clip-path: path("M -60 0 L -30 0 C -30 9 -4 9 -4 21 C -4 33 -22 31 -22 41 C -22 50 -34 52 -34 60 L -60 60 Z");
}
.gooey-hold.holding .hold-body, .gooey-hold.done .hold-body {
  clip-path: path("M 272 0 L 226 0 C 226 9 216 11 216 21 C 216 31 234 33 234 43 C 234 51 220 52 220 60 L 272 60 Z");
}
.gooey-hold.holding .hold-goo, .gooey-hold.done .hold-goo {
  clip-path: path("M -60 0 L 230 0 C 230 9 220 11 220 21 C 220 31 238 33 238 43 C 238 51 224 52 224 60 L -60 60 Z");
}
.gooey-hold.holding .hold-body, .gooey-hold.holding .hold-goo { transition: clip-path 1100ms linear; }
.gooey-hold.done .hold-body, .gooey-hold.done .hold-goo { transition: clip-path 100ms linear; }

.gooey-hold .hold-words { position: absolute; inset: 0 0 4px; display: flex; align-items: center; justify-content: center; gap: 8px; }

/* The row stands still. The icon and the text each slide on their own, and nothing else moves
   or scales them. Two movements on top of each other made the icon shake. */
.gooey-hold .hold-icon, .gooey-hold .hold-text { transition: 220ms cubic-bezier(0.23, 1, 0.32, 1); transition-property: opacity, transform; }
.gooey-hold .hold-icon { height: 28px; }
.gooey-hold .hold-icon svg { display: block; }
.gooey-hold .hold-done > span { opacity: 0; transform: translateY(14px); }
.gooey-hold.done .hold-words > span { opacity: 0; transform: translateY(-14px); }
.gooey-hold.done .hold-done > span { opacity: 1; transform: none; }
.gooey-hold.done .hold-done .hold-icon { transition: opacity 100ms, transform 420ms var(--spring); }
.gooey-hold:not(.done) .hold-done > span { transition-duration: 100ms; }
.gooey-hold .hold-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-hold g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-hold .hold-words > span { transform: none !important; }
}
`;
