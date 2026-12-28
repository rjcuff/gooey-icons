import { playOnHover } from '../src/engine/playOnHover.js';
import { createIcon } from '../src/vanilla.js';
import { setUpCodeBlock } from './codeBlock.js';
import { createColorPicker } from './colorPicker.js';
import { createGooSlider } from './gooSlider.js';
import { createMorphIcon } from './morphIcon.js';
import { setUpRoundButton } from './roundButton.js';
import { CLOSE_ICON, NEXT_ICON, PLAY_ICON, PREVIOUS_ICON } from './siteIcons.js';
import { hideTooltip } from './tooltip.js';

const PLAY_AFTER = 220; // ms. The dialog has arrived by then.

// The pop-up with one big icon, its colors, gooeyness and code.
// Returns open(icon, icons). Previous and Next go through that list of icons.
export function setUpIconDialog({ onClose }) {
  const dialog = document.getElementById('icon-dialog');
  const blobButton = document.getElementById('blob');
  const title = document.getElementById('icon-name');
  const blob = createMorphIcon(blobButton.querySelector('svg'));

  let icon = null;
  let icons = [];
  let color = null; // null is each icon's own color
  let goo = 0.5;

  const codeBlock = setUpCodeBlock(() => ({ icon, color, goo }));
  const colorPicker = createColorPicker(document.getElementById('colors'), (newColor) => {
    color = newColor;
    blob.setColor(color);
    updateControls();
  });
  const gooSlider = createGooSlider(document.getElementById('goo'), {
    onChange: (newGoo) => {
      goo = newGoo;
      blob.setGoo(goo);
      codeBlock.update();
    },
    // Stretched, so you can see how far the goo reaches.
    onHold: blob.play,
    onLetGo: blob.stop,
  });

  function open(newIcon, newIcons) {
    icons = newIcons;
    show(newIcon, { instant: true });
    dialog.showModal();
    blob.playOnce(PLAY_AFTER);
  }

  function show(newIcon, options) {
    icon = newIcon;
    blob.show(icon, options);
    title.textContent = icon.name;
    blobButton.setAttribute('aria-label', `Play ${icon.name}`);
    updateControls();
  }

  // After the last icon comes the first one again.
  function step(amount) {
    if (icons.length < 2) return;
    show(icons.at((icons.indexOf(icon) + amount) % icons.length));
  }

  function updateControls() {
    colorPicker.showOwnColor(icon.color);
    gooSlider.showColor(color ?? icon.color);
    codeBlock.update();
  }

  playOnHover(blobButton, blobButton, blob, new AbortController().signal);

  const playButton = document.getElementById('play');
  createIcon(playButton, PLAY_ICON);
  playButton.addEventListener('click', () => blob.playOnce());

  setUpRoundButton('previous', PREVIOUS_ICON, 'Previous').addEventListener('click', () => step(-1));
  setUpRoundButton('next', NEXT_ICON, 'Next').addEventListener('click', () => step(1));
  setUpRoundButton('close', CLOSE_ICON, 'Close').addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (event) => {
    const amount = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // Colors, the slider, the tabs and the code use the arrow keys themselves.
    if (!amount || event.target.closest('input, pre')) return;
    event.preventDefault();
    step(amount);
  });

  // The panel fills the dialog, so a press on the dialog itself is a press outside.
  // It must also start there, or dragging out of the slider would close the dialog.
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => { pressedOutside = event.target === dialog; });
  dialog.addEventListener('click', (event) => {
    if (pressedOutside && event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    hideTooltip();
    onClose();
  });

  return { open };
}
