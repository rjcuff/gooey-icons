import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createIcon, view } from 'gooey-icons/vanilla';

const MELT_TIME = 150; // ms for one character
const WAVE_TIME = 130; // ms between the first and the last one, at most

// A password you can look at. The dots melt into the letters, starting at the eye.
//   value          what is in it at the start
//   autoComplete   'new-password' when people make up a new one
//   onChange       gets what is typed
export function PasswordField({ label = 'Password', name = 'password', value = 'melt-with-me-42', autoComplete = 'current-password', onChange }) {
  const [isShown, setIsShown] = useState(false);
  const input = useRef(null);
  const overlay = useRef(null);
  const iconBox = useRef(null);
  const icon = useRef(null);
  const melt = useRef(null); // the motion that is running now
  const before = useRef(null); // where everything was just before the change
  const id = useId();
  const gooId = `goo${id.replace(/\W/g, '')}`;

  useEffect(() => {
    icon.current = createIcon(iconBox.current, eyeDrawing, { size: 32, trigger: 'none' });
    return () => {
      icon.current.destroy();
      melt.current?.end();
    };
  }, []);

  function toggle() {
    const { selectionStart, selectionEnd, selectionDirection, scrollLeft } = input.current;
    before.current = { selection: [selectionStart, selectionEnd, selectionDirection], scrollLeft };
    icon.current.switchShape(!isShown);
    setIsShown(!isShown);
  }

  // The browser has just swapped dots and letters, but nothing is on the screen yet.
  useLayoutEffect(() => {
    if (!before.current) return;
    const { selection, scrollLeft } = before.current;
    before.current = null;
    if (input.current.selectionStart !== selection[0] || input.current.selectionEnd !== selection[1]) {
      input.current.setSelectionRange(...selection);
    }
    if (melt.current) melt.current.turnBack();
    else melt.current = startMelt(input.current, overlay.current, isShown, scrollLeft, () => { melt.current = null; });
  }, [isShown]);

  return (
    <div className="gooey-password">
      <style>{css}</style>
      <GooFilter id={gooId} />
      <div className="password-top">
        <label htmlFor={id}>{label}</label>
        <span role="status" key={isShown}>{isShown ? 'Shown' : 'Hidden'}</span>
      </div>
      <div className="password-row">
        <input
          ref={input}
          id={id}
          name={name}
          type={isShown ? 'text' : 'password'}
          defaultValue={value}
          autoComplete={autoComplete}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false" /* some browsers send text to a server to check it */
          onChange={(event) => {
            melt.current?.end();
            onChange?.(event.target.value);
          }}
        />
        <span ref={overlay} className="password-melt" style={{ '--goo': `url(#${gooId})` }} aria-hidden="true" />
        <button
          type="button"
          aria-label={isShown ? 'Hide password' : 'Show password'}
          onPointerDown={(event) => event.preventDefault()} /* keeps the cursor in the field */
          onClick={toggle}
        >
          <span ref={iconBox} className="password-icon" />
        </button>
      </div>
    </div>
  );
}

// Lays a moving copy over the field, and hides the real text for that short time. The copy is
// thrown away at the end, so the password is never left behind in the page.
function startMelt(input, overlay, isShown, oldScroll, onEnd) {
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !input.value || input.offsetWidth === 0) return null;

  const letters = [...input.value];
  const dotScroll = isShown ? oldScroll : input.scrollLeft;
  const letterScroll = isShown ? input.scrollLeft : oldScroll;
  const dotPlaces = findMiddles(overlay, letters.map(() => '•'), 'password-dots').map((x) => x - dotScroll);
  const letterPlaces = findMiddles(overlay, letters).map((x) => x - letterScroll);
  const isInView = (x) => x > -10 && x < input.clientWidth + 10;
  const visible = letters.map((_, i) => i).filter((i) => isInView(dotPlaces[i]) || isInView(letterPlaces[i])).reverse();

  const wave = Math.min(WAVE_TIME, visible.length * 14);
  const animations = visible.flatMap((i, order) => {
    const mover = document.createElement('span');
    const dot = document.createElement('i');
    dot.className = 'password-dots';
    const letter = document.createElement('b');
    dot.textContent = '•';
    letter.textContent = letters[i];
    mover.append(dot, letter);
    overlay.append(mover);

    const delay = (wave * order) / Math.max(1, visible.length - 1);
    const timing = {
      duration: MELT_TIME,
      delay,
      endDelay: wave - delay, // all equally long, so they stay in step when they turn back
      fill: 'both',
      easing: 'cubic-bezier(0.4, 0, 0.3, 1)',
      direction: isShown ? 'normal' : 'reverse',
    };
    return [
      mover.animate({ transform: [dotPlaces[i], letterPlaces[i]].map((x) => `translateX(${x}px) translateX(-50%)`) }, timing),
      // Only goo while it melts. Before and after, it looks exactly like the browser's own text.
      mover.animate({ filter: ['none', 'var(--goo)', 'var(--goo)', 'none'], offset: [0, 0.02, 0.98, 1] }, { ...timing, easing: 'linear' }),
      dot.animate({ transform: ['scale(1)', 'scale(1.7)', 'scale(0.2)'], opacity: [1, 1, 0] }, timing),
      letter.animate({ transform: ['scale(0.3)', 'scale(1)'], opacity: [0, 1] }, timing),
    ];
  });

  function end() {
    animations.forEach((animation) => animation.cancel());
    overlay.replaceChildren();
    input.classList.remove('melting');
    onEnd();
  }

  input.classList.add('melting');
  Promise.all(animations.map((animation) => animation.finished)).then(end, () => {}); // canceled is fine
  return { end, turnBack: () => animations.forEach((animation) => animation.reverse()) };
}

// The middle of every character, measured in the same font as the field.
function findMiddles(overlay, characters, className = '') {
  const ruler = document.createElement('em');
  ruler.className = className;
  ruler.append(...characters.map((character) => document.createTextNode(character)));
  overlay.append(ruler);
  const { left, width } = ruler.getBoundingClientRect();
  const zoom = width / ruler.offsetWidth || 1;
  const range = document.createRange();
  const middles = [...ruler.childNodes].map((node) => {
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    return (box.left + box.width / 2 - left) / zoom;
  });
  ruler.remove();
  return middles;
}

// Our view icon has an open and a closed eye. Here the closed one comes first.
const eyeDrawing = {
  ...view,
  color: '#0b8088',
  mark: '#ffffff',
  parts: view.parts.map((part) => {
    const kind = ['dot', 'line', 'poly'].find((name) => part[name]);
    return { ...part, [kind]: part.on, on: part[kind] };
  }),
};

// Blurs a dot and its letter a little and makes the edge sharp again, so one melts into the other.
function GooFilter({ id }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <filter id={id} x="-50%" y="15%" width="200%" height="70%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="1" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 7 -2.6" />
      </filter>
    </svg>
  );
}

const css = `
.gooey-password {
  box-sizing: border-box;
  width: 264px;
  padding: 16px 12px 16px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/20px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-password .password-top { display: flex; justify-content: space-between; margin: 0 8px 12px; }
.gooey-password .password-top span { color: #5f626e; font-size: 14px; font-weight: 600; animation: gooey-password-appear 200ms; }
@keyframes gooey-password-appear { from { opacity: 0; } }

.gooey-password .password-row { position: relative; height: 48px; border-radius: 24px; background: #eceef4; }
.gooey-password .password-row:has(input:focus-visible) { outline: 2px solid #2f6bff; outline-offset: 2px; }
.gooey-password input, .gooey-password .password-melt { position: absolute; inset: 0 52px 0 18px; font: 600 16px/48px system-ui, sans-serif; letter-spacing: 0; }
.gooey-password input {
  box-sizing: border-box;
  width: calc(100% - 70px);
  height: 48px;
  margin: 0;
  border: 0;
  border-radius: 0;
  padding: 0;
  outline: none;
  background: none;
  color: #17171a;
  caret-color: #17171a;
}
.gooey-password input:autofill { box-shadow: inset 0 0 0 48px #eceef4; } /* instead of the browser's own blue */
.gooey-password input::-ms-reveal { display: none; } /* Edge has an eye of its own */
.gooey-password input.melting { -webkit-text-fill-color: transparent; }

.gooey-password .password-melt { overflow: hidden; pointer-events: none; white-space: pre; }
.gooey-password .password-melt span { position: absolute; left: 0; display: grid; place-items: center; }
.gooey-password .password-melt :is(i, b, em) { grid-area: 1 / 1; font: inherit; }
.gooey-password input[type='password'], .gooey-password .password-melt .password-dots { font-size: 24px; }
.gooey-password em { position: absolute; }

.gooey-password button {
  position: absolute;
  right: 2px;
  top: 2px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}
.gooey-password button:active { transform: scale(0.92); }
.gooey-password button:focus-visible { outline: 2px solid #2f6bff; outline-offset: -2px; }
.gooey-password .password-icon { height: 32px; }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-password g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-password button { transform: none !important; }
}
`;
