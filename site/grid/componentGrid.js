import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { setUpComponentDialog } from '../componentDialog.js';
import { COMPONENTS } from '../components/index.js';
import { createCardFooter } from './cardFooter.js';

const NO_CODE = 'The code did not load. Reload the page to try again.';

// Fills list with one card per component. Each card holds the real, working thing.
export function createComponentGrid(list) {
  let openedButton = null;
  let getCode = null; // comes a moment later, see code.js
  const openDialog = setUpComponentDialog({
    onClose: () => openedButton.focus({ preventScroll: true }),
  });

  function createCard(component) {
    const demo = document.createElement('div');
    demo.className = 'demo';
    // At once instead of a moment later, so no card slides in empty.
    flushSync(() => createRoot(demo).render(createElement(component.Component)));

    const { footer, codeButton } = createCardFooter({
      name: component.name,
      getCode: () => getCode(component.file),
      onOpen: async () => {
        openedButton = codeButton;
        await codeLoading;
        openDialog({ ...component, code: getCode?.(component.file) ?? NO_CODE });
      },
    });

    const card = document.createElement('li');
    card.className = 'card';
    card.append(demo, footer);
    return card;
  }

  list.replaceChildren(...COMPONENTS.map(createCard));

  const codeLoading = import('../components/code.js').then((module) => {
    getCode = module.getCode;
  }, () => {}); // no network: the pop-up says so
}
