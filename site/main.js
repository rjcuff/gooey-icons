import { createIcon, heart, icons } from '../src/vanilla.js';
import { setUpInstallBlock } from './installBlock.js';
import { GITHUB_ICON } from './siteIcons.js';
import { addTooltip } from './tooltip.js';
import { setUpSearch } from './wall/search.js';
import { createWall } from './wall/wall.js';

const wall = createWall(document.getElementById('wall'), { onOpen: openDialog });
wall.show(icons);
setUpSearch(icons, (matches, isSearching) => wall.show(matches, { canCenter: isSearching }));

setUpInstallBlock();

const name = document.getElementById('name');
createIcon(name, heart, { size: 28 });

const githubLink = document.getElementById('github');
createIcon(githubLink, GITHUB_ICON);
addTooltip(githubLink, 'GitHub');

// The pop-up is more than half of the code, and the page looks finished without it. So it
// loads at the first sign of someone being there, long before they can click an icon.
let dialog = null;

function loadDialog() {
  dialog ??= import('./iconDialog.js').then(({ setUpIconDialog }) => (
    setUpIconDialog({ onClose: wall.focus })
  ));
  return dialog;
}
for (const type of ['pointermove', 'pointerdown', 'keydown']) {
  addEventListener(type, loadDialog, { once: true });
}

async function openDialog(icon, shownIcons) {
  wall.rest();
  const { open } = await loadDialog();
  open(icon, shownIcons);
}
