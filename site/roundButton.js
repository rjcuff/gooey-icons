import { createIcon } from '../src/vanilla.js';
import { addTooltip } from './tooltip.js';

// Puts one of our own icons and a tooltip in a round button that is in index.html.
export function setUpRoundButton(id, icon, tooltip) {
  const button = document.getElementById(id);
  createIcon(button, icon);
  addTooltip(button, tooltip);
  return button;
}
