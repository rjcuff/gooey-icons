import { useEffect, useRef, useState } from 'react';
import { GooeyMail } from 'gooey-icons';

const DONE_TIME = 2600; // ms before the field comes back

const WORDS = { typing: 'Join', sending: 'One moment', done: 'Subscribed', failed: 'Please try again' };

// An email field. The button swallows it when you send, and tells you how it went.
//   onSubscribe  gets the address. Return a promise, and it waits for it.
export function SubscribeField({ placeholder = 'you@example.com', onSubscribe = wait }) {
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState('typing'); // then 'sending', then 'done' or 'failed'
  const timer = useRef(0);
  const isThere = useRef(false);
  const isTyping = phase === 'typing';

  useEffect(() => {
    isThere.current = true;
    return () => {
      isThere.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  // The browser has checked the address by now, and says so itself when it is not right.
  async function send(event) {
    event.preventDefault();
    if (!isTyping) return;
    setPhase('sending');
    let result = 'done';
    try {
      await onSubscribe(email);
    } catch {
      result = 'failed';
    }
    if (!isThere.current) return;
    setPhase(result);
    timer.current = setTimeout(() => {
      if (result === 'done') setEmail(''); // after a mistake you can send it again
      setPhase('typing');
    }, DONE_TIME);
  }

  return (
    <form className={`gooey-subscribe ${phase}`} onSubmit={send}>
      <style>{css}</style>
      <span className="subscribe-body" />
      <input
        type="email"
        required
        value={email}
        readOnly={!isTyping}
        placeholder={placeholder}
        aria-label="Email address"
        autoComplete="email"
        onChange={(event) => setEmail(event.target.value)}
      />
      <span className="subscribe-goo subscribe-side" />
      <span className="subscribe-goo" />
      <button type="submit" aria-disabled={!isTyping}>{WORDS.typing}</button>
      <span className="subscribe-result" role="status">
        {!isTyping && (
          <span key={phase}>
            {phase === 'done' && <GooeyMail size={28} color="#ffffff" trigger="none" />}
            {WORDS[phase]}
          </span>
        )}
      </span>
    </form>
  );
}

// Stands in for your own work.
function wait() {
  return new Promise((resolve) => { setTimeout(resolve, 900); });
}

const css = `
.gooey-subscribe {
  position: relative;
  box-sizing: border-box;
  width: 264px;
  height: 60px;
  border-radius: 30px;
  color: #17171a;
  font: 600 16px/1 system-ui, sans-serif; /* below 16px an iPhone zooms in */
  letter-spacing: -0.01em;
}
/* The white body leaves once the goo covers it. If it stayed, it would shine through as a thin
   light line around the edge. */
.gooey-subscribe .subscribe-body { position: absolute; inset: 0; border-radius: 30px; background: #fff; box-shadow: inset 0 -4px #dcdfe8; }
.gooey-subscribe:not(.typing) .subscribe-body { opacity: 0; transition: opacity 70ms 190ms; }

.gooey-subscribe:has(input:focus-visible) { outline: 2px solid #5b9bff; outline-offset: 3px; }
.gooey-subscribe input {
  position: absolute;
  inset: 0 84px 4px 0;
  width: 180px;
  border: 0;
  padding: 0 0 0 22px;
  outline: none;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-overflow: ellipsis;
}
.gooey-subscribe input::placeholder { color: #6a6d78; opacity: 1; }

/* One shape of goo: first the button, then everything. */
.gooey-subscribe .subscribe-goo {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: #7a2ff2;
  clip-path: inset(6px 6px 10px 184px round 28px);
  transition: clip-path 360ms cubic-bezier(0.3, 1.25, 0.5, 1), background-color 200ms;
}
/* The same shape, lower and darker, makes it look thick. */
.gooey-subscribe .subscribe-side { background: #531bb0; transform: translateY(4px); }
.gooey-subscribe:has(button:active) .subscribe-goo { clip-path: inset(8px 8px 12px 186px round 28px); transition-duration: 100ms; }
.gooey-subscribe:not(.typing) .subscribe-goo { clip-path: inset(0 0 4px 0 round 30px); transition: clip-path 300ms cubic-bezier(0.3, 0.7, 0.2, 1), background-color 200ms; }
.gooey-subscribe.failed .subscribe-goo { background: #d92d3a; }
.gooey-subscribe.failed .subscribe-side { background: #97131f; }

.gooey-subscribe button {
  position: absolute;
  inset: 6px 6px 6px auto;
  width: 74px;
  height: 48px;
  padding-bottom: 4px;
  border-radius: 24px;
  color: #fff;
  font: inherit;
  font-weight: 650;
  letter-spacing: inherit;
  transition: opacity 120ms 120ms;
  border: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.gooey-subscribe button:focus-visible { outline: 2px solid #17171a; outline-offset: -4px; }
.gooey-subscribe:not(.typing) button { opacity: 0; transition-delay: 0ms; cursor: default; }

.gooey-subscribe .subscribe-result { position: absolute; inset: 0 0 4px; display: grid; place-items: center; color: #fff; font-weight: 650; pointer-events: none; }
.gooey-subscribe .subscribe-result span { display: flex; align-items: center; gap: 8px; animation: gooey-subscribe-appear 220ms cubic-bezier(0.2, 0.9, 0.3, 1) backwards; }
.gooey-subscribe.sending .subscribe-result span { animation-delay: 140ms; } /* the goo comes first */
@keyframes gooey-subscribe-appear { from { opacity: 0; transform: translateY(10px) scale(0.92); } }

/* The icon's empty layer for details would be filtered for nothing. */
.gooey-subscribe g > g:empty { filter: none; }

@media (prefers-reduced-motion: reduce) {
  .gooey-subscribe .subscribe-goo { transition: none !important; }
  .gooey-subscribe .subscribe-result span { animation-name: gooey-subscribe-fade; }
  @keyframes gooey-subscribe-fade { from { opacity: 0; } }
}
`;
