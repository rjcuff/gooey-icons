import { useEffect, useId, useRef, useState } from 'react';
import { GooeyTrash } from 'gooey-icons';

// A delete button that asks first. It stretches and splits in two: Cancel and Delete.
export function DeleteButton({ onDelete }) {
  const [step, setStep] = useState('start'); // 'start', 'asking' or 'deleted'
  const askedAt = useRef(0);
  const box = useRef(null);
  const startButton = useRef(null);
  const cancelButton = useRef(null);
  const gooId = `goo${useId().replace(/\W/g, '')}`;
  const isAsking = step === 'asking';

  // The button you just pressed is gone, so the focus moves along. Cancel is the safe one.
  useEffect(() => {
    if (!box.current.contains(document.activeElement)) return;
    if (isAsking) cancelButton.current.focus();
    else startButton.current.focus();
  }, [isAsking]);

  useEffect(() => {
    if (step !== 'deleted') return undefined;
    const timer = setTimeout(setStep, 1600, 'start');
    return () => clearTimeout(timer);
  }, [step]);

  function ask(event) {
    askedAt.current = event.timeStamp;
    setStep('asking');
  }

  function confirm(event) {
    // A double click on the first button should never delete anything.
    if (event.timeStamp - askedAt.current < 500) return;
    setStep('deleted');
    onDelete?.();
  }

  function cancelOnEscape(event) {
    if (event.key !== 'Escape' || !isAsking) return;
    event.stopPropagation();
    event.preventDefault(); // an open <dialog> around it stays open
    setStep('start');
  }

  return (
    <div
      ref={box}
      className={`gooey-delete ${isAsking ? 'asking' : ''}`}
      onKeyDown={cancelOnEscape}
    >
      <style>{css}</style>
      <GooFilter id={gooId} />
      <span className="goo" style={{ filter: `url(#${gooId})` }}>
        <span className="neck" />
        <span className="left" />
        <span className="right" />
      </span>
      <button type="button" className="start" ref={startButton} inert={isAsking} onClick={ask}>
        <GooeyTrash size={32} color="#ffffff" />
        {step === 'deleted' ? 'Deleted' : 'Delete'}
      </button>
      <button type="button" className="cancel" ref={cancelButton} inert={!isAsking} onClick={() => setStep('start')}>
        Cancel
      </button>
      <button type="button" className="confirm" inert={!isAsking} onClick={confirm}>
        Delete
      </button>
      <span className="status" role="status">
        {isAsking && 'Delete it for good?'}
        {step === 'deleted' && 'Deleted'}
      </span>
    </div>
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
.gooey-delete {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  position: relative;
  width: 268px;
  height: 64px;
}
.gooey-delete .goo { position: absolute; inset: 0; transition: transform 450ms var(--spring); }
.gooey-delete:has(button:active) .goo { transform: scale(1.03, 0.88); transition-duration: 100ms; }
.gooey-delete .goo span {
  position: absolute;
  top: 0;
  width: 122px;
  height: 64px;
  border-radius: 40px;
  background: #f0255a;
  transition: transform 600ms var(--spring), background-color 250ms;
}

/* Together in the middle, 64px from where they end up. */
.gooey-delete .left { left: 0; transform: translateX(64px); }
.gooey-delete .right { right: 0; transform: translateX(-64px); }
.gooey-delete.asking .left { transform: none; background: #3d3d44; }
.gooey-delete.asking .right { transform: none; }

/* The neck between them gets thinner until it snaps. */
.gooey-delete .goo .neck { left: 104px; width: 60px; border-radius: 0; background: #8f3149; transform: scaleY(0.9); transition: none; }
.gooey-delete.asking .goo .neck { transform: scaleY(0); transition: transform 320ms cubic-bezier(0.3, 0, 0.7, 1); }

.gooey-delete button {
  position: absolute;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 122px;
  height: 59px;
  border-radius: 40px;
  color: #fff;
  border: 0;
  padding: 0;
  background: none;
  font: 800 19px/1 system-ui, sans-serif;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 500ms var(--spring), opacity 180ms ease-out;
}
.gooey-delete button[inert] { opacity: 0; transition-duration: 500ms, 100ms; }
.gooey-delete button:focus-visible { outline: 3px solid #fff; outline-offset: 6px; }
.gooey-delete .start { left: 65px; width: 138px; }
.gooey-delete .start[inert] { transform: scale(0.7); }
.gooey-delete .cancel { left: 0; }
.gooey-delete .cancel[inert] { transform: translateX(64px); }
.gooey-delete .confirm { right: 0; }
.gooey-delete .confirm[inert] { transform: translateX(-64px); }

/* Only for screen readers */
.gooey-delete .status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (prefers-reduced-motion: reduce) {
  .gooey-delete .goo, .gooey-delete .goo span, .gooey-delete.asking .goo .neck { transition: none; }
  .gooey-delete button { transition-property: opacity; }
  .gooey-delete:has(button:active) .goo { transform: none; }
}
`;
