import { createIcon } from '../src/vanilla.js';
import { addTooltip } from './tooltip.js';

// Puts one of our own icons and a tooltip in a round button that is in index.html.
export function setUpRoundButton(button, icon, tooltip) {
  createIcon(button, icon);
  addTooltip(button, tooltip);
}
