import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { setUpComponentDialog } from '../componentDialog.js';
import { COMPONENTS } from '../components/index.js';
import { createCardFooter } from './cardFooter.js';

// Fills list with one card per component. Each card holds the real, working thing.
export function createComponentGrid(list) {
  let openedButton = null;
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
      getCode: () => component.code,
      onOpen: () => {
        openedButton = codeButton;
        openDialog(component);
      },
    });

    const card = document.createElement('li');
    card.className = 'card';
    card.append(demo, footer);
    return card;
  }

  list.replaceChildren(...COMPONENTS.map(createCard));
}
