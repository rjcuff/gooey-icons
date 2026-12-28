import { addTooltip } from './tooltip.js';

const COLORS = {
  Red: '#ff1f57',
  Coral: '#ff4a1c',
  Amber: '#ffb30f',
  Yellow: '#ffd21a',
  Lime: '#b8f23d',
  Green: '#19d68f',
  Sky: '#4cc4ff',
  Blue: '#2f7bff',
  Purple: '#8b5cff',
  Pink: '#ff7ac8',
  Cream: '#fff4d9',
  White: '#ffffff',
};

// Fills container with colors to pick from. The first one is the icon's own color.
// onPick receives the picked color, or null for the icon's own.
// Returns showOwnColor, to call when another icon comes along.
export function createColorPicker(container, onPick) {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'color-picker';

  const legend = document.createElement('legend');
  legend.className = 'screen-reader-only';
  legend.textContent = 'Color';

  const ownSwatch = createSwatch('Own color', '');
  ownSwatch.classList.add('own-swatch');
  ownSwatch.querySelector('input').checked = true;

  const swatches = Object.entries(COLORS).map(([name, color]) => createSwatch(name, color));
  fieldset.append(legend, ownSwatch, ...swatches);
  fieldset.addEventListener('change', (event) => onPick(event.target.value || null));
  container.append(fieldset);

  function showOwnColor(color) {
    ownSwatch.style.setProperty('--swatch', color);
  }
  return { showOwnColor };
}

function createSwatch(name, color) {
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'color';
  input.value = color;
  input.setAttribute('aria-label', name);

  const swatch = document.createElement('label');
  swatch.className = 'swatch';
  swatch.style.setProperty('--swatch', color);
  swatch.append(input);
  addTooltip(input, name);
  return swatch;
}
