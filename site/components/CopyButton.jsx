import { useEffect, useId, useRef, useState } from 'react';
import { createIcon } from 'gooey-icons/vanilla';

// A copy button. Both ends run to the middle and melt into one blob with a check.
export function CopyButton({ text = 'npm install gooey-icons' }) {
  const [status, setStatus] = useState(''); // '', 'Copied' or 'Could not copy'
  const iconBox = useRef(null);
  const icon = useRef(null);
  const timer = useRef(0);
  const gooId = `goo${useId().replace(/\W/g, '')}`;
  const isCopied = status === 'Copied';

  useEffect(() => {
    icon.current = createIcon(iconBox.current, copyDrawing, { size: 34, trigger: 'none' });
    return () => {
      clearTimeout(timer.current);
      icon.current.destroy();
    };
  }, []);

  async function copy() {
    const newStatus = await navigator.clipboard.writeText(text).then(
      () => 'Copied',
      () => 'Could not copy',
    );
    show(newStatus);
    clearTimeout(timer.current);
    timer.current = setTimeout(show, 1600, '');
  }

  function show(newStatus) {
    setStatus(newStatus);
    icon.current?.switchShape(newStatus === 'Copied'); // squares or check
  }

  return (
    <>
      <button
        type="button"
        className={`gooey-copy ${isCopied ? 'copied' : ''}`}
        aria-label="Copy"
        onClick={copy}
      >
        <style>{css}</style>
        <GooFilter id={gooId} />
        <span className="goo" style={{ filter: `url(#${gooId})` }}>
          <span className="left" />
          <span className="bar" />
          <span className="right" />
        </span>
        <span className="icon" ref={iconBox} />
        <span className="word">Copy</span>
      </button>
      <span className="gooey-copy-status" role="status">{status}</span>
    </>
  );
}

// Our own drawing, on a board of 64 x 64: two squares that become a check.
const copyDrawing = {
  name: 'Copy',
  onName: 'Copied',
  color: '#ffffff',
  mark: '#4a1fc4',
  parts: [
    {
      poly: [12, 12, 38, 12, 38, 38, 12, 38],
      pull: [7, 7, 33, 7, 33, 33, 7, 33],
      on: [12, 12, 52, 12, 52, 52, 12, 52],
      round: 11,
    },
    {
      poly: [27, 40, 27, 27, 40, 27, 53, 27, 53, 40, 53, 53, 27, 53],
      pull: [31, 44, 31, 31, 44, 31, 57, 31, 57, 44, 57, 57, 31, 57],
      on: [18, 33, 18, 33, 28, 42, 46, 23, 46, 23, 28, 42, 28, 42],
      round: 11,
      top: true,
    },
  ],
};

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
.gooey-copy {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  width: 160px;
  height: 68px;
  border: 0;
  padding: 0;
  background: none;
  color: #fff;
  font: 800 20px/1 system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-copy:focus-visible { outline: 3px solid #8b5cff; outline-offset: 6px; border-radius: 40px; }

.gooey-copy .goo { position: absolute; inset: 0; transition: transform 450ms var(--spring); }
.gooey-copy:active .goo { transform: scale(1.05, 0.86); transition-duration: 100ms; }
.gooey-copy .goo span {
  position: absolute;
  height: 68px;
  border-radius: 40px;
  background: #7a45fb;
  transition: transform 550ms var(--spring);
}
.gooey-copy .left { left: 0; width: 68px; }
.gooey-copy .right { right: 0; width: 68px; }
.gooey-copy .bar { left: 0; right: 0; }

.gooey-copy .icon { position: absolute; top: 14px; left: 26px; transition: transform 550ms var(--spring); }
.gooey-copy .word { position: absolute; top: 21px; left: 74px; transition: 200ms ease-out; transition-property: transform, opacity; }

/* 46px is the way from an end to the middle. */
.gooey-copy.copied .left { transform: translateX(46px) scale(1.06); }
.gooey-copy.copied .right { transform: translateX(-46px) scale(1.06); }
.gooey-copy.copied .bar { transform: scaleX(0.45); }
.gooey-copy.copied .icon { transform: translateX(37px); }
.gooey-copy.copied .word { transform: translateX(-30px) scale(0.6); opacity: 0; transition-duration: 120ms; }

/* Only for screen readers */
.gooey-copy-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .gooey-copy .goo, .gooey-copy .goo span, .gooey-copy .icon { transition: none; }
  .gooey-copy:active .goo { transform: none; }
}
`;
