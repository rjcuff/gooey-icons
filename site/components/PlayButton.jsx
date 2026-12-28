import { useEffect, useId, useRef, useState } from 'react';
import { createIcon, play } from 'gooey-icons/vanilla';

// Play and pause. The button is two blobs, like the two bars of pause: they pull apart when
// it plays, and melt into one when it stops.
export function PlayButton({ onChange }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStretched, setIsStretched] = useState(false);
  const iconBox = useRef(null);
  const icon = useRef(null);
  const timer = useRef(0);
  const gooId = `goo${useId().replace(/\W/g, '')}`;

  useEffect(() => {
    icon.current = createIcon(iconBox.current, play, { size: 44, color: '#ffffff', trigger: 'none' });
    return () => {
      clearTimeout(timer.current);
      icon.current.destroy();
    };
  }, []);

  function toggle() {
    icon.current.switchShape(!isPlaying); // the second drawing is pause
    setIsPlaying(!isPlaying);
    onChange?.(!isPlaying);
    setIsStretched(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(setIsStretched, 150, false);
  }

  return (
    <button
      type="button"
      className={`gooey-play ${isPlaying ? 'playing' : ''} ${isStretched ? 'stretched' : ''}`}
      aria-label={isPlaying ? 'Pause' : 'Play'}
      onClick={toggle}
    >
      <style>{css}</style>
      <GooFilter id={gooId} />
      <span className="goo" style={{ filter: `url(#${gooId})` }}>
        <span className="left" />
        <span className="right" />
      </span>
      <span className="icon" ref={iconBox} />
    </button>
  );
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
.gooey-play {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  --apart: 0px;
  position: relative;
  width: 124px;
  height: 92px;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-play.playing { --apart: 14px; }
.gooey-play.stretched { --apart: 38px; }
.gooey-play:focus-visible { outline: 3px solid #2f7bff; outline-offset: 6px; border-radius: 50px; }

.gooey-play .goo { position: absolute; inset: 0; transition: transform 450ms var(--spring); }
.gooey-play:active .goo { transform: scale(1.08, 0.86); transition-duration: 100ms; }
.gooey-play .left, .gooey-play .right {
  position: absolute;
  top: 0;
  left: 16px;
  width: 92px;
  height: 92px;
  border-radius: 50%;
  background: #2f7bff;
  transition: transform 600ms var(--spring);
}
.gooey-play .left { transform: translateX(calc(var(--apart) * -1)); }
.gooey-play .right { transform: translateX(var(--apart)); }
.gooey-play.stretched .left, .gooey-play.stretched .right { transition-duration: 350ms; }
.gooey-play .icon { position: absolute; top: 21px; left: 40px; height: 44px; }

@media (prefers-reduced-motion: reduce) {
  .gooey-play.stretched { --apart: 0px; }
  .gooey-play.playing { --apart: 14px; }
  .gooey-play .goo, .gooey-play .goo span { transition: none; }
  .gooey-play:active .goo { transform: none; }
}
`;
