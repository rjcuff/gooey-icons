import { useEffect, useRef, useState } from 'react';
import { createIcon } from 'gooey-icons/vanilla';
import { GooeyBolt } from 'gooey-icons';

const SETTLED_TIME = 2400; // ms before it can be asked again

const WORDS = {
  asking: { allow: 'Allow', deny: 'Deny' },
  working: { allow: 'Running', deny: 'Denying' },
  settled: { allow: 'Allowed', deny: 'Denied' },
  failed: { allow: 'That failed', deny: 'That failed' },
};

// An agent asks before it does something. The button you pick swells and swallows the other.
//   onDecision  gets 'allow' or 'deny'. Return a promise, and it waits for it.
export function ToolApproval({ title = 'Run the tests?', command = 'npm test', onDecision = wait }) {
  const [choice, setChoice] = useState(null); // 'allow' or 'deny'
  const [phase, setPhase] = useState('asking'); // then 'working', then 'settled' or 'failed'
  const bolt = useRef(null);
  const timer = useRef(0);
  const isThere = useRef(false);

  useEffect(() => {
    isThere.current = true;
    return () => {
      isThere.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function decide(newChoice) {
    if (phase !== 'asking') return;
    setChoice(newChoice);
    setPhase('working');
    bolt.current.dispatchEvent(new MouseEvent('click')); // plays the icon once
    let result = 'settled';
    try {
      await onDecision(newChoice);
    } catch {
      result = 'failed';
    }
    if (!isThere.current) return;
    setPhase(result);
    timer.current = setTimeout(() => {
      setPhase('asking');
      setChoice(null);
    }, SETTLED_TIME);
  }

  const isAsking = phase === 'asking';
  return (
    <div className={`gooey-approval ${phase} ${choice ?? ''}`} role="group" aria-label={title}>
      <style>{css}</style>
      <div className="approval-top">
        <GooeyBolt ref={bolt} size={32} color="#ffb30f" trigger="click" />
        <span>{title}<code>{command}</code></span>
      </div>
      <div className="approval-row">
        <span className="approval-goo approval-deny"><i /><i /></span>
        <span className="approval-goo approval-allow"><i /><i /></span>
        {['deny', 'allow'].map((name) => (
          <button key={name} type="button" className={`approval-${name}`} aria-disabled={!isAsking} onClick={() => decide(name)}>
            {WORDS.asking[name]}
          </button>
        ))}
        <span className="approval-result" role="status">
          {!isAsking && (
            <span key={phase} className="approval-words">
              {phase !== 'working' && <ResultIcon isGood={phase === 'settled' && choice === 'allow'} isLight={choice === 'allow' || phase === 'failed'} />}
              {WORDS[phase][choice]}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

// A check or a cross that plays once when it appears.
function ResultIcon({ isGood, isLight }) {
  const box = useRef(null);
  useEffect(() => {
    const color = isLight ? '#ffffff' : '#17171a';
    const icon = createIcon(box.current, isGood ? checkDrawing : crossDrawing, { size: 24, color, trigger: 'none' });
    icon.playOnce();
    return () => icon.destroy();
  }, [isGood, isLight]);
  return <span ref={box} className="approval-icon" aria-hidden="true" />;
}

// Stands in for your own work.
function wait() {
  return new Promise((resolve) => { setTimeout(resolve, 1200); });
}

// Our own drawings, on a board of 64 x 64.
const checkDrawing = {
  name: 'Check',
  color: '#ffffff',
  parts: [
    { line: [14, 33, 27, 46, 11], pull: [9, 29, 26, 52, 11] },
    { line: [27, 46, 51, 19, 11], pull: [26, 52, 56, 12, 11] },
  ],
};
const crossDrawing = {
  name: 'Cross',
  color: '#ffffff',
  parts: [
    { line: [18, 18, 46, 46, 11], pull: [10, 10, 54, 54, 9] },
    { line: [46, 18, 18, 46, 11], pull: [54, 10, 10, 54, 9] },
  ],
};

const css = `
.gooey-approval {
  box-sizing: border-box;
  width: 260px;
  padding: 14px 12px 16px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/20px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-approval .approval-top { display: flex; align-items: flex-start; gap: 10px; margin: 0 6px 12px; }
.gooey-approval .approval-top svg { flex: none; margin-top: 3px; }
.gooey-approval code { display: block; color: #5f626e; font: 500 13px/18px ui-monospace, Consolas, monospace; letter-spacing: 0; overflow-wrap: anywhere; }
.gooey-approval .approval-row { position: relative; height: 48px; }

/* Both colors fill the whole row, and each shows only its own half. The first shape is the same
   one a little lower and darker, which makes it look thick. */
.gooey-approval .approval-goo { position: absolute; inset: 0; pointer-events: none; }
.gooey-approval i { position: absolute; inset: 0; transition: clip-path 360ms cubic-bezier(0.3, 1.25, 0.5, 1), background-color 200ms; }
.gooey-approval .approval-deny i { background: #e4e7ef; clip-path: inset(0 122px 4px 0 round 24px); }
.gooey-approval .approval-allow i { background: #0b8f57; clip-path: inset(0 0 4px 122px round 24px); }
.gooey-approval i:first-child { transform: translateY(4px); }
.gooey-approval .approval-deny i:first-child { background: #c3c8d6; }
.gooey-approval .approval-allow i:first-child { background: #076540; }

/* A press sinks the button in a little. */
.gooey-approval.asking:has(button.approval-deny:active) .approval-deny i { clip-path: inset(2px 124px 6px 2px round 24px); transition-duration: 100ms; }
.gooey-approval.asking:has(button.approval-allow:active) .approval-allow i { clip-path: inset(2px 2px 6px 124px round 24px); transition-duration: 100ms; }

/* The picked one grows over the whole row. The other is pulled towards it, and ends up smaller,
   so its color can not shine through at the edge. */
.gooey-approval.allow .approval-goo.approval-allow, .gooey-approval.deny .approval-goo.approval-deny { z-index: 1; }
.gooey-approval.allow .approval-allow i, .gooey-approval.deny .approval-deny i { clip-path: inset(0 0 4px 0 round 24px); transition: clip-path 300ms cubic-bezier(0.3, 0.7, 0.2, 1), background-color 200ms; }
.gooey-approval.allow .approval-deny i { clip-path: inset(10px 90px 14px 40px round 24px); transition: clip-path 260ms cubic-bezier(0.3, 0.7, 0.2, 1); }
.gooey-approval.deny .approval-allow i { clip-path: inset(10px 40px 14px 90px round 24px); transition: clip-path 260ms cubic-bezier(0.3, 0.7, 0.2, 1); }
.gooey-approval.failed.allow .approval-allow i, .gooey-approval.failed.deny .approval-deny i { background: #d92d3a; }
.gooey-approval.failed.allow .approval-allow i:first-child, .gooey-approval.failed.deny .approval-deny i:first-child { background: #97131f; }

.gooey-approval button {
  position: absolute;
  z-index: 2;
  inset-block: 0;
  width: 114px;
  border: 0;
  padding: 0 0 4px;
  border-radius: 24px;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 160ms 160ms;
}
.gooey-approval button.approval-deny { left: 0; }
.gooey-approval button.approval-allow { right: 0; color: #fff; }
.gooey-approval:not(.asking) button { opacity: 0; cursor: default; transition: opacity 90ms; }
.gooey-approval button:focus-visible { outline: 2px solid #2f6bff; outline-offset: 2px; }
.gooey-approval:not(.asking) .approval-row:has(:focus-visible) { border-radius: 24px; outline: 2px solid #2f6bff; outline-offset: 2px; }

.gooey-approval .approval-result { position: absolute; z-index: 2; inset: 0 0 4px; display: grid; place-items: center; pointer-events: none; }
.gooey-approval.allow .approval-result, .gooey-approval.failed .approval-result { color: #fff; }
.gooey-approval .approval-words { display: flex; align-items: center; gap: 6px; animation: gooey-approval-appear 220ms cubic-bezier(0.23, 1, 0.32, 1) backwards; }
.gooey-approval.working .approval-words { animation-delay: 120ms; } /* the goo comes first */
@keyframes gooey-approval-appear { from { opacity: 0; transform: translateY(8px); } }
.gooey-approval .approval-icon { height: 24px; }
.gooey-approval.working .approval-result { animation: gooey-approval-busy 700ms 500ms ease-in-out infinite alternate; }
@keyframes gooey-approval-busy { to { opacity: 0.6; } }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-approval g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-approval i { transition: none !important; }
  .gooey-approval .approval-words { animation-name: gooey-approval-fade; }
  .gooey-approval.working .approval-result { animation: none; }
  @keyframes gooey-approval-fade { from { opacity: 0; } }
}
`;
