import { useId, useRef, useState } from 'react';
import { GooeyFlower } from 'gooey-icons';

// Choose as many as you like. The color flows out from where you press, and chosen
// neighbors melt together.
export function FilterChips({ title = 'Flowers', options = ['New', 'Sale', 'Wild'], onChange }) {
  const [chosen, setChosen] = useState([]);
  const [starts, setStarts] = useState({}); // where each chip was pressed
  const icon = useRef(null);
  const id = `goo${useId().replace(/\W/g, '')}`;

  function toggle(option, event) {
    const newChosen = chosen.includes(option)
      ? chosen.filter((other) => other !== option)
      : [...chosen, option];
    setStarts({ ...starts, [option]: getPressedPoint(event) });
    setChosen(newChosen);
    icon.current.dispatchEvent(new MouseEvent('click')); // plays it once
    onChange?.(newChosen);
  }

  return (
    <div className="gooey-chips" role="group" aria-labelledby={`${id}-title`}>
      <style>{css}</style>
      <div className="chips-top">
        <GooeyFlower ref={icon} size={28} color="#e3246e" trigger="click" />
        <span id={`${id}-title`}>{title}</span>
        <span className="chips-count" role="status">
          {chosen.length === 0 ? 'Show all' : `${chosen.length} chosen`}
        </span>
      </div>
      <div className="chips-row">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={chosen.includes(option)}
            onClick={(event) => toggle(option, event)}
          >
            {option}
          </button>
        ))}
        {/* The same words in white on pink, all in one layer, so chosen chips have no seam. A
            growing circle shows them: a letter turns white exactly where the color is. The
            layer below it is the dark side, the same shapes 4px lower. */}
        {['chips-side', 'chips-goo'].map((layer) => (
          <div key={layer} className={`chips-row ${layer}`} aria-hidden="true">
            {options.map((option, i) => {
              const isChosen = chosen.includes(option);
              const isJoined = isChosen && chosen.includes(options[i + 1]);
              return (
                <span key={option} className="chips-slot">
                  <span className={`chips-color ${isChosen ? 'chosen' : ''}`} style={{ '--start': starts[option] }}>
                    {option}
                  </span>
                  {i < options.length - 1 && <Neck isJoined={isJoined} />}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// The bit of goo between two chosen chips.
function Neck({ isJoined }) {
  return (
    <svg className={`chips-neck ${isJoined ? 'joined' : ''}`} viewBox="-10 0 20 44" width="20" height="44">
      <path d="M -9.4 6.4 A 13.3 13.3 0 0 0 9.4 6.4 L 9.4 37.6 A 13.3 13.3 0 0 0 -9.4 37.6 Z" />
    </svg>
  );
}

// The keyboard has no point, so there the color comes from the middle.
function getPressedPoint({ clientX, clientY, currentTarget, detail }) {
  if (detail === 0) return '50% 50%';
  const box = currentTarget.getBoundingClientRect();
  return `${clientX - box.left}px ${clientY - box.top}px`;
}

const css = `
.gooey-chips {
  --spring: linear(0, 0.24 7%, 0.86 20%, 1.13 31%, 1.15 36%, 1.01 53%, 0.97 63%, 1 82%, 1);
  box-sizing: border-box;
  width: 264px;
  padding: 14px 12px 16px;
  border-radius: 28px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  color: #17171a;
  font: 650 16px/28px system-ui, sans-serif;
  letter-spacing: -0.01em;
}
.gooey-chips .chips-top { display: flex; align-items: center; gap: 8px; margin: 0 6px 10px; }
.gooey-chips .chips-count { margin-left: auto; color: #5f626e; font-size: 14px; font-weight: 600; }
.gooey-chips .chips-row { position: relative; display: flex; gap: 6px; }

.gooey-chips button, .gooey-chips .chips-color {
  border: 0;
  border-radius: 22px;
  padding: 0 14px;
  font: 650 15px/44px system-ui, sans-serif;
  letter-spacing: -0.01em;
  text-align: center;
}
.gooey-chips button, .gooey-chips .chips-slot { flex: 1 0 auto; height: 44px; }
.gooey-chips button { background: #eceef4; color: #454853; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.gooey-chips button:focus-visible { outline: 2px solid #2f6bff; outline-offset: 2px; }

.gooey-chips .chips-side, .gooey-chips .chips-goo { position: absolute; inset: 0; pointer-events: none; }
.gooey-chips .chips-side { --color: #a8124a; --text: transparent; top: 4px; }
.gooey-chips .chips-goo { --color: #e3246e; --text: #fff; }
.gooey-chips .chips-slot { position: relative; }
.gooey-chips .chips-color {
  display: block;
  background: var(--color);
  color: var(--text);
  clip-path: circle(0 at var(--start, 50% 50%));
  transition: clip-path 180ms cubic-bezier(0.3, 0.6, 0.4, 1);
}
.gooey-chips .chosen { clip-path: circle(100px at var(--start, 50% 50%)); transition-duration: 280ms; }

/* It waits for the color to get there, and lets go first. */
.gooey-chips .chips-neck { position: absolute; top: 0; right: -13px; fill: var(--color); opacity: 0; transform: scaleY(0.3); transition: transform 90ms ease-out, opacity 60ms; }
.gooey-chips .joined { opacity: 1; transform: none; transition: transform 420ms 90ms var(--spring), opacity 40ms 90ms; }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-chips g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-chips .chips-color { clip-path: none; opacity: 0; transition: opacity 150ms; }
  .gooey-chips .chosen { opacity: 1; }
  .gooey-chips .chips-neck { transform: none; transition: opacity 150ms !important; }
}
`;
