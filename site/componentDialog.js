import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { createCopyButton } from './copyButton.js';
import { setUpDialog } from './dialog.js';

// The pop-up for a component: one to try, and its code. Returns open(component).
export function setUpComponentDialog({ onClose }) {
  const dialog = document.getElementById('component-dialog');
  const title = document.getElementById('component-name');
  const code = document.getElementById('component-code');
  const stage = createRoot(document.getElementById('component-stage'));
  const openDialog = setUpDialog(dialog, { onClose });

  const copyButton = createCopyButton({
    label: 'Copy code',
    text: 'Copy',
    tooltip: 'Copy code',
    getText: () => code.textContent,
    onFail: () => getSelection().selectAllChildren(code),
  });
  dialog.querySelector('.copy-code').append(copyButton.element);

  return function open({ name, Component, code: newCode }) {
    title.textContent = name;
    code.textContent = newCode;
    copyButton.showCopyIcon();
    // A new key makes React start over, so it never opens half used.
    stage.render(createElement(Component, { key: performance.now() }));
    openDialog();
    code.parentElement.scrollTo(0, 0);
  };
}
