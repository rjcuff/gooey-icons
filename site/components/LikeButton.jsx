import { useEffect, useId, useRef, useState } from 'react';
import { createIcon, heart } from 'gooey-icons/vanilla';

// A like button. The count is its own blob of goo: it pinches off, and melts back.
export function LikeButton({ count = 128, onChange }) {
  const [isLiked, setIsLiked] = useState(false);
  const [isApart, setIsApart] = useState(false);
  const iconBox = useRef(null);
  const icon = useRef(null);
  const timer = useRef(0);
  const gooId = `goo${useId().replace(/\W/g, '')}`;

  useEffect(() => {
    const hoverArea = iconBox.current.closest('button');
    icon.current = createIcon(iconBox.current, heart, { size: 34, color: 'currentColor', hoverArea });
    return () => {
      clearTimeout(timer.current);
      icon.current.destroy();
    };
  }, []);

  function toggle() {
    setIsLiked(!isLiked);
    onChange?.(!isLiked);
    icon.current.playOnce();
    setIsApart(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsApart(false), 240);
  }

  const total = isLiked ? count + 1 : count;
  return (
    <button
      type="button"
      className={`gooey-like ${isApart ? 'apart' : ''}`}
      aria-pressed={isLiked}
      aria-label={`Like, ${total} so far`}
      onClick={toggle}
    >
      <style>{css}</style>
      <GooFilter id={gooId} />
      <span className="goo" style={{ filter: `url(#${gooId})` }}>
        <span className="body" />
        <span className="drop" />
      </span>
      <span className="icon" ref={iconBox} />
      <span className="number">
        <span className="strip">
          <span>{count}</span>
          <span>{count + 1}</span>
        </span>
      </span>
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
.gooey-like {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  --color: #34343a;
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
.gooey-like[aria-pressed=true] { --color: #f0255a; color: #fff; }
.gooey-like:focus-visible { outline: 3px solid currentColor; outline-offset: 6px; border-radius: 40px; }

.gooey-like .goo { position: absolute; inset: 0; transition: transform 450ms var(--spring); }
.gooey-like:active .goo { transform: scale(1.05, 0.88); transition-duration: 100ms; }
.gooey-like .body, .gooey-like .drop {
  position: absolute;
  border-radius: 40px;
  background: var(--color);
  transition: transform 500ms var(--spring), background-color 200ms;
}
.gooey-like .body { left: 0; width: 72px; height: 68px; }
.gooey-like .drop { top: 8px; right: 0; bottom: 8px; left: 66px; }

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

/* The count lets go, and the button squashes a little from the kick. */
.gooey-like.apart .drop, .gooey-like.apart .number { transform: translateX(30px); transition-duration: 380ms; }
.gooey-like.apart .body { transform: scale(0.94, 1.05); }

@media (prefers-reduced-motion: reduce) {
  .gooey-like *, .gooey-like.apart * { transition-property: background-color; }
  .gooey-like:active .goo, .gooey-like.apart .body, .gooey-like.apart .drop, .gooey-like.apart .number { transform: none; }
}
`;
