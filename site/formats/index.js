import { recolorIcon } from '../../src/engine/recolorIcon.js';
import { getHtmlCode } from './html.js';
import { getReactCode } from './react.js';
import { getSvgCode } from './svg.js';

// The formats an icon can be copied in. getCode takes { icon, color, goo } and returns text.
export const FORMATS = {
  React: { getCode: getReactCode },
  HTML: { getCode: (look) => getHtmlCode(applyLook(look)) },
  SVG: { getCode: (look) => getSvgCode(applyLook(look)), note: 'Still image, no motion' },
};

// HTML and SVG carry the whole drawing, so the look is written into it.
function applyLook({ icon, color, goo }) {
  return { ...recolorIcon(icon, color ?? icon.color), goo };
}

const STORAGE_KEY = 'gooey-format';

// Remembers the last picked format. Some browsers block storage, and then it is just React.
export function loadFormat() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return Object.hasOwn(FORMATS, saved) ? saved : 'React';
  } catch {
    return 'React';
  }
}

export function saveFormat(name) {
  try {
    localStorage.setItem(STORAGE_KEY, name);
  } catch {
    // Not being remembered next time is fine.
  }
}
