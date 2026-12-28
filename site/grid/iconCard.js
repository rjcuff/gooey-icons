import { PLAY_TIME } from '../../src/engine/motion.js';
import { getReactCode } from '../formats/react.js';
import { showPicture } from '../pictures.js';
import { createButton, createCardFooter } from './cardFooter.js';

const SQUEEZE_TIME = 130; // ms. How long a click on a playing icon squeezes it.

// One card: the icon, and below it the name, a copy button and View code.
//
// Mouse and keyboard: the icon plays while you are on it, and a click squeezes it.
// Touch: it plays when you tap it, and not when you only scroll past.
export function createIconCard(icon, liveIcons, onOpen) {
  const image = document.createElement('img');
  image.alt = '';
  image.draggable = false;
  showPicture(image, icon);

  const holder = document.createElement('span');
  holder.className = 'holder';
  holder.append(image);

  const iconButton = createButton('card-icon', `Play ${icon.name}`);
  iconButton.append(holder);

  const { footer, codeButton } = createCardFooter({
    name: icon.name,
    getCode: () => getReactCode({ icon, color: null, goo: 0.5 }),
    onOpen,
  });

  const element = document.createElement('li');
  element.className = 'card';
  element.append(iconButton, footer);

  playWhenUsed(element, iconButton, liveIcons, { icon, holder, image });
  return { element, codeButton };
}

function playWhenUsed(card, iconButton, liveIcons, cell) {
  let isHovered = false;
  let isFocused = false;
  let timer = 0;

  function update() {
    clearTimeout(timer);
    if (isHovered || isFocused) liveIcons.play(cell);
    else liveIcons.stop(cell);
  }

  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    isHovered = true;
    update();
  });
  card.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    isHovered = false;
    update();
  });
  iconButton.addEventListener('focus', () => {
    isFocused = iconButton.matches(':focus-visible'); // the keyboard, not a click
    if (isFocused) update();
  });
  iconButton.addEventListener('blur', () => {
    if (!isFocused) return;
    isFocused = false;
    update();
  });

  iconButton.addEventListener('click', () => {
    clearTimeout(timer);
    const isPlaying = isHovered || isFocused;
    if (isPlaying) liveIcons.stop(cell);
    else liveIcons.play(cell);
    timer = setTimeout(update, isPlaying ? SQUEEZE_TIME : PLAY_TIME);
  });
}
