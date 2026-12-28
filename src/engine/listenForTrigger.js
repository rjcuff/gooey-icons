import { playOnHover } from './playOnHover.js';

// Connects an icon's motion to 'hover' or 'click'. Any other trigger leaves it still.
// Aborting signal removes every listener.
export function listenForTrigger(trigger, element, hoverArea, motion, signal) {
  if (trigger === 'hover') playOnHover(element, hoverArea, motion, signal);
  if (trigger === 'click') element.addEventListener('click', motion.playOnce, { signal });
}
