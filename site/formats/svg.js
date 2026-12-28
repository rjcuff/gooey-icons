import { describePart } from '../../src/engine/drawShapes.js';
import { getGooFilter, getMarkFilter } from '../../src/engine/gooFilter.js';

// The icon at rest, with its own filters inside, so it works alone.
export function getSvgCode(icon) {
  const { name, color, mark, goo = 0.5, parts } = icon;
  const id = getId(name, [color, mark], goo);
  const markParts = parts.filter((part) => part.top);
  const gooParts = parts.filter((part) => !part.top);

  const lines = [getGooFilter(id, goo), printGroup(id, color, gooParts)];
  if (markParts.length > 0) {
    lines.push(getMarkFilter(`${id}-mark`), printGroup(`${id}-mark`, mark, markParts));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="96" height="96" role="img" aria-label="${name}">
${indent(lines.join('\n'))}
</svg>
`;
}

// Different for every icon and every setting, so two pasted icons never share a filter.
function getId(name, colors, goo) {
  const usedColors = colors.filter(Boolean).map((color) => color.replace('#', ''));
  return ['gooey', name.toLowerCase(), ...usedColors, Math.round(goo * 100)].join('-');
}

function printGroup(filterId, color, parts) {
  const shapes = parts.map(printShape).join('\n');
  return `<g filter="url(#${filterId})" fill="${color}" stroke="${color}" stroke-width="0">\n${indent(shapes)}\n</g>`;
}

function printShape(part) {
  const { tag, attributes } = describePart(part);
  const text = Object.entries(attributes).map(([name, value]) => `${name}="${value}"`);
  return `<${tag} ${text.join(' ')}/>`;
}

function indent(text) {
  return text.replace(/^/gm, '  ');
}
