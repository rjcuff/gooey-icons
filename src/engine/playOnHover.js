const SHORTEST_PLAY = 170; // ms. A quick tap still stretches all the way out.
const CLICK_ECHO = 500; // ms. A click this soon after playing belongs to the same press.

// Decides when an icon plays. It calls three functions and knows nothing about drawing:
//   play     when playing starts, and when a mouse press is let go
//   stop     when it ends
//   squeeze  when the mouse is pressed on an icon that is already playing
//
// Mouse: plays while over hoverArea, which can be bigger than the icon's own element.
// Touch: while the finger is down on the element.
// Keyboard: while Space or Enter is down.
//
// signal comes from an AbortController. Aborting it removes every listener and timer.
export function playOnHover(element, hoverArea, { play, stop, squeeze }, signal) {
  let activeInput = null; // 'mouse', 'touch', 'keyboard', or null when nothing plays
  let startTime = 0;
  let endTime = 0;
  let stopTimer = 0;

  function listen(target, type, handler) {
    target.addEventListener(type, handler, { signal });
  }
  signal.addEventListener('abort', () => clearTimeout(stopTimer));

  function start(input) {
    if (activeInput) return;
    if (stopTimer) stopNow();
    activeInput = input;
    startTime = performance.now();
    play();
  }

  function end(input) {
    if (activeInput !== input) return;
    activeInput = null;
    endTime = performance.now();
    const timeLeft = SHORTEST_PLAY - (endTime - startTime);
    stopTimer = setTimeout(stopNow, Math.max(0, timeLeft));
  }

  function stopNow() {
    clearTimeout(stopTimer);
    stopTimer = 0;
    stop();
  }

  // Mouse
  listen(hoverArea, 'pointerenter', (event) => {
    if (getPointer(event) === 'mouse') start('mouse');
  });
  listen(hoverArea, 'pointerleave', (event) => {
    if (getPointer(event) === 'mouse') end('mouse');
  });

  // Touch
  listen(element, 'pointerleave', (event) => {
    if (getPointer(event) === 'touch') end('touch');
  });
  listen(element, 'pointercancel', (event) => end(getPointer(event)));

  // Pressing: this starts a touch, and squeezes for a mouse.
  listen(element, 'pointerdown', (event) => {
    if (getPointer(event) === 'touch') {
      start('touch');
      return;
    }
    if (activeInput === 'mouse' && event.button === 0) squeeze();
  });
  listen(element, 'pointerup', (event) => {
    if (getPointer(event) === 'touch') {
      end('touch');
      return;
    }
    if (activeInput === 'mouse' && event.button === 0) play();
  });

  // Keyboard
  listen(element, 'keydown', (event) => {
    if (isPressKey(event) && !event.repeat) start('keyboard');
  });
  listen(element, 'keyup', (event) => {
    if (isPressKey(event)) end('keyboard');
  });
  listen(element, 'blur', () => end('keyboard'));

  // Screen readers send only a click, with no pointer or key before it.
  listen(element, 'click', (event) => {
    const hasPointer = event.detail > 0;
    const justPlayed = performance.now() - endTime <= CLICK_ECHO;
    if (hasPointer || activeInput || justPlayed) return;
    start('keyboard');
    end('keyboard');
  });
}

// A pen can hover, so it counts as a mouse.
function getPointer(event) {
  return event.pointerType === 'touch' ? 'touch' : 'mouse';
}

function isPressKey(event) {
  return event.key === ' ' || event.key === 'Enter';
}
