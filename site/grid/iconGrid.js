import { createLiveIcons } from '../liveIcons.js';
import { createIconCard } from './iconCard.js';

// Fills list with one card per icon. onOpen receives the icon whose code you want to see.
// Returns focus, for when the pop-up closes.
export function createIconGrid(list, icons, { onOpen }) {
  const liveIcons = createLiveIcons();
  let openedCard = null;

  const cards = icons.map((icon) => {
    const card = createIconCard(icon, liveIcons, () => {
      openedCard = card;
      onOpen(icon);
    });
    return card;
  });
  list.replaceChildren(...cards.map((card) => card.element));

  function focus() {
    openedCard?.codeButton.focus({ preventScroll: true });
  }
  return { focus };
}
