const DELAY = 300; // ms the mouse must rest on a button first
const WARM_TIME = 300; // ms after one closes in which the next opens at once
const GAP = 8; // px between tooltip and button, and to the edge of the screen

// One tooltip is shared by every button. Screen readers skip it, because each button
// already has an aria-label.
const tooltip = document.createElement('div');
tooltip.className = 'tooltip';
tooltip.popover = 'manual';
tooltip.setAttribute('aria-hidden', 'true');
document.body.append(tooltip);

let owner = null; // the button whose tooltip is showing
let delayTimer = 0;
let closedAt = -Infinity;

// Returns a function that changes the text, for example from Copy to Copied.
export function addTooltip(button, text) {
  let currentText = text;

  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'touch') openTooltip(button, currentText);
  });
  button.addEventListener('pointerleave', hideTooltip);

  button.addEventListener('focus', () => {
    // True for the keyboard, false for a click or a tap.
    if (button.matches(':focus-visible')) show(button, currentText, 'instant');
  });
  button.addEventListener('blur', hideTooltip);

  return function setText(newText) {
    currentText = newText;
    if (owner === button) show(button, currentText, 'instant');
  };
}

// For things that decide themselves when they are hovered, like the wall.
export function openTooltip(element, text) {
  clearTimeout(delayTimer);
  if (performance.now() - closedAt < WARM_TIME) {
    show(element, text, 'instant');
    return;
  }
  delayTimer = setTimeout(() => show(element, text), DELAY);
}

export function hideTooltip() {
  clearTimeout(delayTimer);
  if (!owner) return;
  owner = null;
  closedAt = performance.now();
  tooltip.hidePopover();
}

function show(button, text, speed) {
  clearTimeout(delayTimer);
  owner = button;
  tooltip.textContent = text;
  tooltip.classList.toggle('instant', speed === 'instant');
  if (!tooltip.matches(':popover-open')) tooltip.showPopover();
  place(button.getBoundingClientRect());
}

// Above the button and centered on it, but never outside the screen.
function place(button) {
  const width = tooltip.offsetWidth;
  const height = tooltip.offsetHeight;
  const center = button.left + button.width / 2;

  const farthestLeft = document.documentElement.clientWidth - width - GAP;
  const left = Math.max(GAP, Math.min(center - width / 2, farthestLeft));

  const above = button.top - height - GAP;
  const fitsAbove = above >= GAP;
  const top = fitsAbove ? above : button.bottom + GAP;

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
  // Grow out of the button, not out of the tooltip's own middle.
  tooltip.style.transformOrigin = `${center - left}px ${fitsAbove ? '100%' : '0%'}`;
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hideTooltip();
}, true);
// true also catches scrolling inside the code, not only the page.
document.addEventListener('scroll', hideTooltip, true);
