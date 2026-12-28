import { createCopyButton } from './copyButton.js';
import { FORMATS, loadFormat, saveFormat } from './formats/index.js';
import { createTabs } from './tabs.js';

// The format tabs, the code and the Copy button.
// getLook returns { icon, color, goo }: what the big icon looks like right now. A color of
// null is the icon's own.
// Returns update, to call whenever any of that changes.
export function setUpCodeBlock(getLook) {
  const block = document.getElementById('code-block');
  const code = document.getElementById('code');
  const note = document.getElementById('format-note');
  let format = loadFormat();

  const copyButton = createCopyButton({
    label: 'Copy code',
    text: 'Copy',
    tooltip: 'Copy code',
    getText: () => code.textContent,
    onFail: () => getSelection().selectAllChildren(code),
  });
  document.querySelector('#icon-dialog .copy-code').append(copyButton.element);

  createTabs(document.getElementById('format-tabs'), {
    label: 'Code format',
    names: Object.keys(FORMATS),
    picked: format,
    onPick: (name) => {
      format = name;
      saveFormat(name);
      block.scrollTop = 0;
      update();
    },
  });

  function update() {
    // The check would be wrong now: this code has not been copied yet.
    copyButton.showCopyIcon();
    note.textContent = FORMATS[format].note ?? '';
    code.textContent = FORMATS[format].getCode(getLook());
  }
  return { update };
}
