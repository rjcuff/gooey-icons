import { useEffect, useRef, useState } from 'react';
import { createIcon } from 'gooey-icons/vanilla';

const GAP = 16; // px between the bubble and the box
const THINKING = { wide: 64, tall: 40 }; // px, the size of the bubble with the three dots

// Ask something. A bubble pulls away from the box, thinks, and grows around the answer.
//   onAsk         gets the question and { signal }, returns a promise of the answer.
//                 The signal aborts when someone presses stop, so you can pass it to fetch.
//   suggestions   questions that are typed for you, one after the other
export function AskBox({ onAsk = pretend, suggestions = Object.keys(ANSWERS), placeholder = 'Ask anything' }) {
  const [phase, setPhase] = useState('resting'); // or 'thinking' or 'answered'
  const [text, setText] = useState(suggestions[0] ?? '');
  const [answer, setAnswer] = useState('');
  const [usesMouse, setUsesMouse] = useState(false);
  const all = useRef(null);
  const input = useRef(null);
  const answerBox = useRef(null);
  const iconBox = useRef(null);
  const icon = useRef(null);
  const bubble = useRef(null);
  const running = useRef(null); // the question on its way: { controller, question }
  const asked = useRef(0);
  const isThinking = phase === 'thinking';

  useEffect(() => {
    icon.current = createIcon(iconBox.current, sendDrawing, { size: 26, trigger: 'none' });
    bubble.current = createBubble(all.current);
    return () => {
      running.current?.controller.abort();
      icon.current.destroy();
      bubble.current.stop();
    };
  }, []);

  useEffect(() => icon.current.switchShape(isThinking), [isThinking]);

  useEffect(() => {
    if (phase === 'resting') bubble.current.moveTo({ rise: 0, ...THINKING });
    if (phase === 'thinking') bubble.current.moveTo({ rise: 1, ...THINKING });
    if (phase === 'answered') bubble.current.moveTo({ rise: 1, ...fitAnswer(answerBox.current) });
  }, [phase, answer]);

  // Measures again when the width changes, which is also what happens when it was hidden first.
  useEffect(() => {
    let lastWidth = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (!input.current) return; // just removed from the page
      if (entry.contentRect.width === lastWidth) return;
      lastWidth = entry.contentRect.width;
      fitQuestion(input.current);
      if (answerBox.current) bubble.current.moveTo(fitAnswer(answerBox.current), true);
    });
    observer.observe(all.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => fitQuestion(input.current), [text]);

  async function ask() {
    const question = text.trim();
    if (!question) return;
    const controller = new AbortController();
    running.current = { controller, question };
    setText('');
    setPhase('thinking');
    let result;
    try {
      result = await onAsk(question, { signal: controller.signal });
    } catch {
      result = 'Something went wrong. Please try again.';
    }
    if (controller.signal.aborted) return;
    asked.current += 1;
    const next = suggestions[asked.current % suggestions.length] ?? '';
    setText((typed) => typed || next);
    setAnswer(result);
    setPhase('answered');
  }

  function stop() {
    running.current.controller.abort();
    setText(text || running.current.question); // so it can be changed and asked again
    setPhase('resting');
  }

  function submit(event) {
    event.preventDefault();
    if (isThinking) stop();
    else ask();
  }

  function onKeyDown(event) {
    // Enter also picks a word in Japanese or Chinese, for example. That is not sending.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!isThinking) ask();
  }

  return (
    <form
      className={`gooey-ask ${phase} ${usesMouse ? 'by-mouse' : ''}`}
      onSubmit={submit}
      onPointerDown={() => setUsesMouse(true)}
      onKeyUp={(event) => event.key === 'Tab' && setUsesMouse(false)}
    >
      <style>{css}</style>
      <div className="ask-all" ref={all}>
        {/* The bubble and its dark side. They lie behind the box, so the bubble can come out of it. */}
        <svg className="ask-goo" width="1" height="1" aria-hidden="true">
          <path fill="#dcdfe8" transform="translate(0 4)" />
          <path fill="#ffffff" />
        </svg>
        <div role="status">
          {isThinking && <span className="ask-dots"><i /><i /><i /><b>Thinking</b></span>}
          {phase === 'answered' && <div className="ask-answer" ref={answerBox}><span>{answer}</span></div>}
        </div>
        <div className="ask-field">
          <textarea
            ref={input}
            rows="1"
            value={text}
            placeholder={placeholder}
            aria-label={placeholder}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="submit" aria-label={isThinking ? 'Stop' : 'Send'}>
            <span className="ask-icon" ref={iconBox} />
          </button>
        </div>
      </div>
    </form>
  );
}

// The box grows with the question, up to the max-height in the CSS.
function fitQuestion(input) {
  input.style.height = 'auto';
  if (input.scrollHeight > 0) input.style.height = `${input.scrollHeight}px`;
}

// Lines break before the edge, so the box is often wider than its longest line. This makes it
// hug the text, and tells the bubble that size.
function fitAnswer(box) {
  box.style.width = '';
  if (box.offsetWidth === 0) return THINKING; // hidden right now
  const zoom = box.getBoundingClientRect().width / box.offsetWidth;
  const textWidth = box.firstChild.getBoundingClientRect().width / zoom;
  const scrollbar = box.offsetWidth - box.clientWidth;
  box.style.width = `${Math.ceil(textWidth) + 34 + scrollbar}px`; // 17 on both sides
  return { wide: box.offsetWidth, tall: box.offsetHeight };
}

// Three springs draw everything: how far the bubble is out of the box, its width and its height.
// They keep their speed when the target changes halfway.
function createBubble(all) {
  const paths = all.querySelectorAll('.ask-goo path');
  const springs = { rise: createSpring(0), wide: createSpring(THINKING.wide), tall: createSpring(THINKING.tall) };
  let frame = 0;
  let lastTime = 0;

  function draw() {
    const [rise, wide, tall] = Object.values(springs).map((spring) => spring.value);
    const isHidden = rise < 0.01;
    paths.forEach((path) => path.setAttribute('d', isHidden ? '' : drawBubble(rise, wide, tall)));
    // The box moves down by half of what appears above it, so together they stay in the middle.
    all.style.transform = isHidden ? '' : `translateY(${(rise * (tall + GAP)) / 2}px)`;
  }

  function step(time) {
    const seconds = Math.min((time - lastTime) / 1000, 0.032);
    lastTime = time;
    const isMoving = Object.values(springs).map((spring) => stepSpring(spring, seconds)).some(Boolean);
    draw();
    frame = isMoving ? requestAnimationFrame(step) : 0;
  }

  return {
    moveTo(targets, isInstant = matchMedia('(prefers-reduced-motion: reduce)').matches) {
      Object.entries(targets).forEach(([name, target]) => {
        springs[name].target = target;
        if (isInstant) Object.assign(springs[name], { value: target, speed: 0 });
      });
      if (isInstant) return draw();
      if (frame) return undefined;
      lastTime = performance.now();
      frame = requestAnimationFrame(step);
      return undefined;
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

const createSpring = (value) => ({ value, target: value, speed: 0 });

// Returns whether it still moves.
function stepSpring(spring, seconds) {
  const steps = 8;
  for (let i = 0; i < steps; i += 1) {
    const force = 520 * (spring.target - spring.value) - 36 * spring.speed;
    spring.speed += (force * seconds) / steps;
    spring.value += (spring.speed * seconds) / steps;
  }
  const size = Math.max(1, Math.abs(spring.target));
  if (Math.abs(spring.target - spring.value) > size / 1000 || Math.abs(spring.speed) > size / 50) return true;
  Object.assign(spring, { value: spring.target, speed: 0 });
  return false;
}

// 0 is the top of the box, and up is negative. All shapes are drawn clockwise, because shapes in
// opposite directions cut holes in each other.
function drawBubble(rise, wide, tall) {
  const left = 16 * (1 - rise);
  const right = left + wide;
  const gap = -THINKING.tall + rise * (THINKING.tall + GAP);
  const isTouching = gap < 0;
  const bottom = isTouching ? Math.max(-gap, dip(left, 30) + 3) : -gap;
  const top = -gap - tall;
  const round = Math.min(tall / 2, 22);
  const foot = isTouching ? 0 : round * Math.min(1, gap / 6); // straight sides until it lets go
  const body = `M ${left} ${bottom - foot} V ${top + round} A ${round} ${round} 0 0 1 ${left + round} ${top} H ${right - round} A ${round} ${round} 0 0 1 ${right} ${top + round} V ${bottom - foot} A ${foot} ${foot} 0 0 1 ${right - foot} ${bottom} H ${left + foot} A ${foot} ${foot} 0 0 1 ${left} ${bottom - foot} Z`;
  if (!isTouching) return `${body} ${drawNeck(left, bottom, gap, foot)}`;
  const flow = Math.min(9, Math.max(0, -top - round)); // the side flows into the box
  return `${body} M ${right} ${-flow} Q ${right} 0 ${right + flow} 0 V 3 H ${right - 9} V ${-flow} Z`;
}

// The goo between the bubble and the box gets thinner and breaks, and both ends jump back.
function drawNeck(left, bottom, gap, foot) {
  if (gap > GAP - 0.5) return '';
  const x = left + 32;
  const waist = Math.max(0, 28 * (1 - gap / 11));
  const tip = Math.min(gap / 2, 6 * Math.max(0, 1 - (gap - 11) / (GAP - 11.5))); // half the gap until it breaks
  const reach = Math.min(waist + 12, 30);
  const upper = bottom - dip(32 - reach, foot) - 0.5;
  const lowerLeft = dip(x - reach, 30) + 0.5;
  const upperEnd = bottom + tip;
  const lowerEnd = -tip;
  return `M ${x + reach} ${upper} Q ${x + waist} ${bottom} ${x + waist} ${upperEnd} H ${x - waist} Q ${x - waist} ${bottom} ${x - reach} ${upper} Z M ${x - waist} ${lowerEnd} H ${x + waist} Q ${x + waist} 0 ${x + reach} 0.5 L ${x - reach} ${lowerLeft} Q ${x - waist} ${dip(x - waist, 30)} ${x - waist} ${lowerEnd} Z`;
}

// How far a round corner has dropped, this far from its end.
function dip(distance, radius) {
  if (distance >= radius) return 0;
  return radius - Math.sqrt(radius ** 2 - (radius - Math.max(distance, 0)) ** 2);
}

// Our own drawing, on a board of 64 x 64: an arrow whose three lines become a square.
const sendDrawing = {
  name: 'Send',
  onName: 'Stop',
  color: '#ffffff',
  parts: [
    { line: [32, 13, 32, 51, 10], pull: [32, 6, 32, 47, 10], on: [32, 23, 32, 41, 15] },
    { line: [32, 13, 16, 29, 10], pull: [32, 6, 11, 23, 10], on: [23, 23, 23, 41, 15] },
    { line: [32, 13, 48, 29, 10], pull: [32, 6, 53, 23, 10], on: [41, 23, 41, 41, 15] },
  ],
};

// Stands in for a real model.
const ANSWERS = {
  'Why is goo so fun?': 'Because it never quite lets go. Pull it and it stretches, drop it and it melts back.',
  'Can I use this?': 'Yes. Copy the code, it is all yours.',
};
function pretend(question, { signal }) {
  return new Promise((resolve) => {
    const reply = ANSWERS[question] ?? 'This is only a demo. Connect your own model, and its answer shows up here.';
    const timer = setTimeout(() => resolve(reply), 1800);
    signal.addEventListener('abort', () => clearTimeout(timer));
  });
}

const css = `
.gooey-ask {
  display: grid;
  align-content: center;
  width: 100%;
  max-width: 290px;
  height: 206px; /* room for the box and an answer of five lines */
  color: #17171a;
  font: 600 16px/22px system-ui, sans-serif; /* below 16px an iPhone zooms in */
  letter-spacing: -0.01em;
}
.gooey-ask .ask-all { position: relative; }
.gooey-ask .ask-goo { position: absolute; top: 0; left: 0; overflow: visible; pointer-events: none; }

.gooey-ask .ask-field {
  position: relative;
  box-sizing: border-box;
  display: flex;
  min-height: 60px;
  padding: 17px 62px 21px 20px;
  border-radius: 30px;
  background: #fff;
  box-shadow: inset 0 -4px #dcdfe8;
  cursor: text;
  transition: box-shadow 150ms;
}
.gooey-ask.by-mouse .ask-field:has(textarea:focus) { box-shadow: inset 0 -4px #c0c6d6; }
.gooey-ask:not(.by-mouse) .ask-field:has(textarea:focus) { outline: 2px solid #5b9bff; outline-offset: 3px; }
.gooey-ask textarea {
  flex: 1;
  min-width: 0;
  min-height: 22px;
  max-height: 44px;
  margin: 0;
  border: 0;
  padding: 0;
  outline: none;
  resize: none;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
}
.gooey-ask textarea::placeholder { color: #6a6d78; opacity: 1; }

.gooey-ask button {
  position: absolute;
  right: 6px;
  bottom: 10px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 50%;
  padding: 0 0 4px;
  background: #2f6bff;
  box-shadow: inset 0 -4px #1743ae;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}
.gooey-ask button:active { transform: scale(0.94); }
.gooey-ask button:focus-visible { outline: 2px solid #17171a; outline-offset: 1px; }
.gooey-ask .ask-icon { height: 26px; }

/* The words wait until the bubble is there. */
.gooey-ask .ask-answer, .gooey-ask .ask-dots { position: absolute; left: 0; bottom: calc(100% + 16px); animation: gooey-ask-appear 160ms 170ms ease-out backwards; }
.gooey-ask .ask-answer {
  box-sizing: border-box;
  width: max-content;
  max-width: 85%;
  max-height: 124px;
  border: solid transparent; /* unlike padding, a long answer does not scroll through it */
  border-width: 12px 0;
  padding: 0 17px;
  overflow: auto;
  font-size: 15px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.gooey-ask .ask-dots { display: flex; align-items: center; justify-content: center; gap: 5px; width: 64px; height: 40px; }
.gooey-ask i { width: 8px; height: 8px; border-radius: 50%; background: #8d93a5; animation: gooey-ask-bob 900ms ease-in-out infinite; }
.gooey-ask i:nth-child(2) { animation-delay: 120ms; }
.gooey-ask i:nth-child(3) { animation-delay: 240ms; }
@keyframes gooey-ask-bob { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(-5px); } }
@keyframes gooey-ask-appear { from { opacity: 0; } }
/* Only for screen readers */
.gooey-ask b { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-ask g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-ask i { animation-name: gooey-ask-fade; }
  .gooey-ask button { transform: none !important; }
  @keyframes gooey-ask-fade { 30% { opacity: 0.4; } }
}
`;
