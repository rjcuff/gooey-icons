import { useEffect, useRef, useState } from 'react';
import { createGooeyIcon, GooeyDownload } from 'gooey-icons';

const WIDTH = 224;
const DONE_TIME = 2000; // ms

// A download button that fills with goo while it works.
//   onDownload  gets a function to report how far it is, from 0 to 1. Returns a promise.
export function DownloadButton({ text = 'Download', size = '24 MB', onDownload = pretend }) {
  const [phase, setPhase] = useState('resting'); // or 'loading', 'done' or 'failed'
  const [progress, setProgress] = useState(0);
  const timer = useRef(0);
  const isThere = useRef(false);

  useEffect(() => {
    isThere.current = true;
    return () => {
      isThere.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function start() {
    if (phase !== 'resting') return;
    setPhase('loading');
    let result = 'done';
    try {
      await onDownload((part) => isThere.current && setProgress(part));
    } catch {
      result = 'failed';
    }
    if (!isThere.current) return;
    setPhase(result);
    setProgress(1);
    timer.current = setTimeout(() => {
      setPhase('resting');
      setProgress(0);
    }, DONE_TIME);
  }

  const status = { resting: '', loading: 'Downloading', done: 'Downloaded', failed: 'The download failed' };
  const words = {
    resting: [text, size],
    loading: ['Downloading', `${Math.round(progress * 100)}%`],
    done: ['Downloaded'],
    failed: ['Try again'],
  }[phase];
  const front = progress * (WIDTH + 32) - 12; // the wave is 24px deep, and the body ends 8px behind

  return (
    <>
      <button
        type="button"
        className={`gooey-download ${phase}`}
        aria-label={`${text}, ${size}`}
        aria-disabled={phase !== 'resting'}
        onClick={start}
      >
        <style>{css}</style>
        {/* The words are there twice: dark on the white body, and white in the goo. */}
        <span className="download-body" style={{ clipPath: drawBody(front) }} aria-hidden="true">
          <Words phase={phase} words={words} color="#0a78c4" />
        </span>
        <span className="download-goo" style={{ clipPath: drawGoo(front) }} aria-hidden="true">
          <Words phase={phase} words={words} color="#ffffff" />
        </span>
      </button>
      <span className="gooey-download-status" role="status">{status[phase]}</span>
    </>
  );
}

function Words({ phase, words: [main, extra], color }) {
  const Icon = { done: Check, failed: Cross }[phase] ?? GooeyDownload;
  return (
    <span key={phase} className="download-words">
      <Icon size={28} color={color} trigger="none" />
      {main}
      {extra && <small>{extra}</small>}
    </span>
  );
}

// The front of the goo is a wavy line. The white body ends 4px behind it, because white that
// stayed under the goo would shine through as a thin light line around the button.
function drawFront(x) {
  return `L ${x - 4} 0 C ${x - 4} 10 ${x + 12} 11 ${x + 12} 21 C ${x + 12} 32 ${x - 12} 32 ${x - 12} 43 C ${x - 12} 51 ${x} 52 ${x} 60`;
}
const drawGoo = (x) => `path("M -40 0 ${drawFront(x)} L -40 60 Z")`;
const drawBody = (x) => `path("M ${WIDTH + 40} 0 ${drawFront(x - 4)} L ${WIDTH + 40} 60 Z")`;

// Stands in for a real download.
function pretend(report) {
  return new Promise((resolve) => {
    let part = 0;
    const timer = setInterval(() => {
      part = Math.min(1, part + 0.03 + Math.random() * 0.08);
      report(part);
      if (part < 1) return;
      clearInterval(timer);
      setTimeout(resolve, 250);
    }, 100);
  });
}

// Our own drawings, on a board of 64 x 64.
const Check = createGooeyIcon({
  name: 'Check',
  color: '#ffffff',
  parts: [
    { line: [14, 34, 27, 47, 11], pull: [9, 29, 26, 52, 11] },
    { line: [27, 47, 51, 19, 11], pull: [26, 52, 56, 12, 11] },
  ],
});
const Cross = createGooeyIcon({
  name: 'Cross',
  color: '#ffffff',
  parts: [
    { line: [18, 18, 46, 46, 11], pull: [10, 10, 54, 54, 9] },
    { line: [46, 18, 18, 46, 11], pull: [54, 10, 10, 54, 9] },
  ],
});

const css = `
.gooey-download {
  position: relative;
  width: 224px;
  height: 60px;
  border: 0;
  border-radius: 30px;
  padding: 0;
  background: none;
  color: #17171a;
  font: 650 16px/1 system-ui, sans-serif;
  letter-spacing: -0.01em;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}
.gooey-download.resting:active { transform: scale(0.97); }
.gooey-download:not(.resting) { cursor: default; }
.gooey-download:focus-visible { outline: 2px solid #5b9bff; outline-offset: 3px; }

/* A little longer than the time between two reports, so the goo never stops in between. */
.gooey-download .download-body, .gooey-download .download-goo { position: absolute; inset: 0; border-radius: 30px; transition: clip-path 200ms linear; }
.gooey-download.resting .download-body, .gooey-download.resting .download-goo { transition: clip-path 300ms cubic-bezier(0.23, 1, 0.32, 1); }
.gooey-download .download-body { background: #fff; box-shadow: inset 0 -4px #dcdfe8; }
.gooey-download .download-goo { background: #0a78c4; box-shadow: inset 0 -4px #07568d; color: #fff; }
.gooey-download.failed .download-goo { background: #d92d3a; box-shadow: inset 0 -4px #97131f; }

.gooey-download .download-words { position: absolute; inset: 0 0 4px; display: flex; align-items: center; justify-content: center; gap: 8px; white-space: nowrap; animation: gooey-download-appear 220ms cubic-bezier(0.23, 1, 0.32, 1); }
.gooey-download small { color: #5f626e; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.gooey-download.loading small { min-width: 36px; text-align: left; }
.gooey-download .download-goo small { color: inherit; }
@keyframes gooey-download-appear { from { opacity: 0; transform: translateY(10px); } }

/* Only for screen readers */
.gooey-download-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-download g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-download { transform: none !important; }
  .gooey-download .download-words { animation-name: gooey-download-fade; }
  @keyframes gooey-download-fade { from { opacity: 0; } }
}
`;
