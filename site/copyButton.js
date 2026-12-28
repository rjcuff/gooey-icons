import { createIcon } from '../src/vanilla.js';
import { COPY_ICON } from './siteIcons.js';
import { addTooltip } from './tooltip.js';

const CHECK_TIME = 1500; // ms. How long the check stays before the copy icon returns.

// The one copy button, used for the install command and for the code.
//   text     optional word next to the icon, which makes it a big white button
//   getText  returns the text to copy
//   onFail   runs when the browser refuses, so the text can be copied by hand
// Returns the element, and showCopyIcon to bring the copy icon back early.
export function createCopyButton({ label, text = '', tooltip, getText, onFail }) {
  const button = createButton(label, text);
  const { switchShape } = createIcon(button, COPY_ICON, { switchesOnHover: false });
  const setTooltip = addTooltip(button, tooltip);
  const status = createStatus();
  let isCheck = false;
  let timer = 0;

  function showCheck() {
    clearTimeout(timer);
    timer = setTimeout(showCopyIcon, CHECK_TIME);
    if (isCheck) return;
    isCheck = true;
    switchShape(true);
    setTooltip('Copied');
    status.textContent = 'Copied';
  }

  function showCopyIcon() {
    clearTimeout(timer);
    if (!isCheck) return;
    isCheck = false;
    switchShape(false);
    setTooltip(tooltip);
    status.textContent = '';
  }

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getText());
      showCheck();
    } catch {
      showCopyIcon();
      onFail();
    }
  });

  const element = document.createElement('span');
  element.className = 'copy-button';
  element.append(button, status);
  return { element, showCopyIcon };
}

function createButton(label, text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = text ? 'main-button' : 'round-button';
  button.setAttribute('aria-label', label);
  button.append(text);
  return button;
}

// Screen readers read this text out whenever it changes.
function createStatus() {
  const status = document.createElement('span');
  status.className = 'screen-reader-only';
  status.setAttribute('aria-live', 'polite');
  return status;
}
