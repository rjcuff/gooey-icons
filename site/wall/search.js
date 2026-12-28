import { CLOSE_ICON, SEARCH_ICON } from '../siteIcons.js';
import { createIcon } from '../../src/vanilla.js';
import { KEYWORDS } from './keywords.js';
import { setUpRoundButton } from '../roundButton.js';

// Connects the search box. onSearch receives the matching icons, and whether anything
// is typed. / puts the cursor in the box and Escape empties it.
export function setUpSearch(icons, onSearch) {
  const input = document.getElementById('search');
  const status = document.getElementById('search-status');
  const noMatch = document.getElementById('no-match');
  const box = input.parentElement;
  createIcon(document.getElementById('search-icon'), SEARCH_ICON, { hoverArea: box });
  const clearButton = setUpRoundButton('clear-search', CLOSE_ICON, 'Clear');

  function search() {
    const text = input.value.trim();
    const matches = findIcons(icons, text);
    clearButton.hidden = input.value === '';
    noMatch.hidden = matches.length > 0;
    noMatch.textContent = matches.length > 0 ? '' : `No “${text}” in the goo yet. Try another word.`;
    status.textContent = text && matches.length > 0 ? `${matches.length} found` : '';
    onSearch(matches, text !== '');
  }

  function clear() {
    if (input.value === '') return;
    input.value = '';
    search();
  }

  input.addEventListener('input', search);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') clear();
  });
  clearButton.addEventListener('click', () => {
    clear();
    input.focus();
  });
  document.addEventListener('keydown', (event) => {
    const isTyping = event.target.matches('input:not([type="radio"], [type="range"])');
    if (event.key !== '/' || isTyping || document.querySelector('dialog[open]')) return;
    event.preventDefault(); // or the / itself would be typed
    input.focus();
  });
}

// Every word must be the start of the icon's name or one of its other words. The best
// matches, by name, come first.
function findIcons(icons, text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return icons;
  const startsIn = (list, word) => list.some((item) => item.startsWith(word));
  const isByName = (icon) => words.every((word) => startsIn(icon.name.toLowerCase().split(' '), word));
  const matches = icons.filter((icon) => {
    const all = `${icon.name} ${KEYWORDS[icon.name] ?? ''}`.toLowerCase().split(' ');
    return words.every((word) => startsIn(all, word));
  });
  return [...matches.filter(isByName), ...matches.filter((icon) => !isByName(icon))];
}
