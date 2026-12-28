import { createIcon, heart, icons } from '../src/vanilla.js';
import { createIconGrid } from './grid/iconGrid.js';
import { setUpInstallBlock } from './installBlock.js';
import { setUpSections } from './sections.js';
import { GITHUB_ICON } from './siteIcons.js';
import { addTooltip } from './tooltip.js';

const grid = createIconGrid(document.getElementById('icons'), icons, { onOpen: openDialog });
setUpSections();
setUpInstallBlock();

createIcon(document.getElementById('name'), heart, { size: 28 });

const githubLink = document.getElementById('github');
createIcon(githubLink, GITHUB_ICON);
addTooltip(githubLink, 'GitHub');

// The pop-up is a lot of code, and the page looks finished without it. So it loads at the
// first sign of someone being there, long before they can open an icon.
let dialog = null;

function loadDialog() {
  dialog ??= import('./iconDialog.js').then(({ setUpIconDialog }) => (
    setUpIconDialog({ onClose: grid.focus })
  ));
  return dialog;
}
for (const type of ['pointermove', 'pointerdown', 'keydown']) {
  addEventListener(type, loadDialog, { once: true });
}

async function openDialog(icon) {
  const { open } = await loadDialog();
  open(icon, icons);
}
