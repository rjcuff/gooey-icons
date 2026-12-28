// Fills a <fieldset> with one tab per name. onPick receives the name of the picked one, and whether
// the keyboard was used.
// Returns pick, to pick one from your own code. That does not call onPick.
//
// The highlight is a second row of tabs in the picked colors, lying exactly on top
// of the first. clip-path hides all of it except one tab, and moving that window
// is the whole animation.
export function createTabs(tabs, { label, names, picked, onPick }) {
  const legend = document.createElement('legend');
  legend.className = 'screen-reader-only';
  legend.textContent = label;

  const labels = names.map((name) => createTab(name, tabs.id, name === picked));
  const row = document.createElement('div');
  row.className = 'row';
  row.append(...labels);

  const highlight = createHighlight(names);
  tabs.append(legend, row, highlight);

  function moveHighlight(shouldSlide) {
    const tab = labels.find((item) => item.querySelector('input').checked);
    const left = tab.offsetLeft - labels[0].offsetLeft;
    const right = row.offsetWidth - left - tab.offsetWidth;
    highlight.classList.toggle('slide', shouldSlide);
    highlight.style.clipPath = `inset(0 ${right}px 0 ${left}px round 99px)`;
  }

  // Arrow keys should feel instant, so only a click or tap slides.
  let usedKeyboard = false;
  tabs.addEventListener('keydown', () => { usedKeyboard = true; });
  tabs.addEventListener('pointerdown', () => { usedKeyboard = false; });
  tabs.addEventListener('change', (event) => {
    moveHighlight(!usedKeyboard);
    onPick(event.target.value, { usedKeyboard });
  });

  // The tabs change width when the font loads or the window resizes.
  new ResizeObserver(() => moveHighlight(false)).observe(row);
  moveHighlight(false);

  function pick(name) {
    labels[names.indexOf(name)].querySelector('input').checked = true;
    moveHighlight(false);
  }
  return { pick };
}

function createTab(name, group, isPicked) {
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = group;
  input.value = name;
  input.checked = isPicked;

  const tab = document.createElement('label');
  tab.append(input, name);
  return tab;
}

function createHighlight(names) {
  const highlight = document.createElement('div');
  highlight.className = 'row highlight';
  // It repeats the words of the real tabs, so screen readers should skip it.
  highlight.setAttribute('aria-hidden', 'true');

  for (const name of names) {
    const copy = document.createElement('span');
    copy.textContent = name;
    highlight.append(copy);
  }
  return highlight;
}
