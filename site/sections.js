import { comeBack, enter, leave, stopMoving } from './cardMotion.js';
import { createTabs } from './tabs.js';

const COMPONENTS_ADDRESS = '#components';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The Icons and Components tabs in the top bar. Each has its own address, so links, reload
// and the back button work.
export function setUpSections() {
  const main = document.getElementById('main');
  const tabList = document.getElementById('section-tabs');
  const sections = {
    Icons: document.getElementById('icon-section'),
    Components: document.getElementById('component-section'),
  };
  let shown = getName();
  let lastSwitch = 0; // counts them, so a slow one notices that a newer one took over
  let components = null;

  const tabs = createTabs(tabList, {
    label: 'Show',
    names: Object.keys(sections),
    picked: shown,
    onPick: (name, { usedKeyboard }) => {
      const address = name === 'Components' ? COMPONENTS_ADDRESS : location.pathname + location.search;
      history.pushState(null, '', address);
      const fromSide = name === 'Components' ? 1 : -1;
      slideTo(name, usedKeyboard || reducedMotion.matches ? 0 : fromSide);
    },
  });

  async function slideTo(name, side) {
    lastSwitch += 1;
    const thisSwitch = lastSwitch;
    if (name === shown) {
      comeBack(sections[shown]);
      return;
    }
    // What you see stays until the other tab is ready.
    if (name === 'Components') await loadComponents();
    if (thisSwitch !== lastSwitch) return;
    await leave(sections[shown], side);
    if (thisSwitch !== lastSwitch) return;
    show(name);
    goToStart();
    enter(sections[name], side);
  }

  function show(name) {
    shown = name;
    for (const [key, section] of Object.entries(sections)) {
      section.hidden = key !== name;
      stopMoving(section);
    }
  }

  // React and the components are only for this tab, so they wait until someone goes for it.
  function loadComponents() {
    components ??= import('./grid/componentGrid.js').then(({ createComponentGrid }) => {
      createComponentGrid(document.getElementById('component-grid'));
    });
    return components;
  }
  tabList.addEventListener('pointerenter', loadComponents, { once: true });

  // Only if you had scrolled past it. Otherwise nothing on screen should move.
  function goToStart() {
    const barHeight = parseFloat(getComputedStyle(main).scrollMarginTop);
    if (main.getBoundingClientRect().top < barHeight) main.scrollIntoView();
  }

  // Back, forward, or a changed address. At once, because the browser also puts the page
  // back where it was scrolled to.
  addEventListener('popstate', () => {
    const name = getName();
    lastSwitch += 1;
    tabs.pick(name);
    show(name);
    if (name === 'Components') loadComponents();
  });

  show(shown);
  if (shown === 'Components') loadComponents();
}

function getName() {
  return location.hash === COMPONENTS_ADDRESS ? 'Components' : 'Icons';
}
