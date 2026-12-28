import { setUpRoundButton } from './roundButton.js';
import { makeSheetDraggable } from './sheet.js';
import { CLOSE_ICON } from './siteIcons.js';
import { hideTooltip } from './tooltip.js';

// What both pop-ups share: the close button, closing by pressing outside, and dragging it
// down on a phone. Escape is built into the browser. Returns a function that opens it.
export function setUpDialog(dialog, { onClose }) {
  const resetSheet = makeSheetDraggable(dialog);

  const closeButton = dialog.querySelector('.close');
  setUpRoundButton(closeButton, CLOSE_ICON, 'Close');
  closeButton.addEventListener('click', () => dialog.close());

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

  return function open() {
    resetSheet();
    dialog.showModal();
  };
}
