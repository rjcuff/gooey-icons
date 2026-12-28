import { useId, useState } from 'react';
import { createGooeyIcon, GooeySun } from 'gooey-icons';

// Light and dark. The thumb stretches while it travels, and lets go of the other side late.
export function ThemeSwitch({ startsDark = false, onChange }) {
  const [isDark, setIsDark] = useState(startsDark);
  const gooId = `goo${useId().replace(/\W/g, '')}`;

  function toggle() {
    setIsDark(!isDark);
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
      <GooFilter id={gooId} />
      <span className="goo" style={{ filter: `url(#${gooId})` }}>
        <span className="first" />
        <span className="second" />
        <span className="third" />
        <span className="last" />
      </span>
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

// Blurs the blobs and makes the edge sharp again, so blobs that are close grow together.
// The darker copy below makes them look thick.
function GooFilter({ id }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="7" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="shape" />
        <feColorMatrix values=".78 0 0 0 0  0 .74 0 0 0  0 0 .82 0 0  0 0 0 1 0" result="side" />
        <feOffset in="shape" dy="-5" result="up" />
        <feComposite in="up" in2="shape" operator="in" result="top" />
        <feMerge><feMergeNode in="side" /><feMergeNode in="top" /></feMerge>
      </filter>
    </svg>
  );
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

/* Four blobs on top of each other. The first one leaves at once, the others stay behind,
   and that is what stretches the thumb. */
.gooey-theme .goo { position: absolute; inset: 0; transition: scale 450ms var(--spring); }
.gooey-theme:active .goo { scale: 1.02 0.9; transition-duration: 100ms; }
.gooey-theme .goo span {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: #ffc61a;
  translate: var(--way);
  transition: translate 380ms var(--arrive);
}
.gooey-theme .goo .second { scale: 0.75; transition: translate 310ms cubic-bezier(0.35, 0.1, 0.35, 1); }
.gooey-theme .goo .third { scale: 0.65; transition: translate 340ms cubic-bezier(0.4, 0.1, 0.3, 1); }
.gooey-theme .goo .last { scale: 0.8; transition: translate 380ms cubic-bezier(0.45, 0.15, 0.25, 1); }

.gooey-theme .icon {
  position: absolute;
  top: 18px;
  left: 21px;
  width: 42px;
  height: 42px;
  translate: var(--way);
  transition: translate 380ms var(--arrive);
}
.gooey-theme .sun, .gooey-theme .moon { position: absolute; inset: 0; transition: 250ms ease-out; transition-property: opacity, transform; }
.gooey-theme[aria-checked=true] .sun, .gooey-theme[aria-checked=false] .moon { opacity: 0; transform: rotate(90deg) scale(0.5); }

@media (prefers-reduced-motion: reduce) {
  .gooey-theme .goo, .gooey-theme .goo span, .gooey-theme .icon { transition: none !important; }
  .gooey-theme .sun, .gooey-theme .moon { transform: none !important; }
  .gooey-theme:active .goo { scale: none; }
}
`;
