// Turns the number lists in src/icons/ into SVG shapes.

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const TAGS = { dot: 'circle', line: 'line', poly: 'polygon' };

// Which kind of shape a part of an icon is: 'dot', 'line' or 'poly'.
export function getKind(part) {
  return Object.keys(TAGS).find((kind) => part[kind]);
}

// A part of an icon at rest, as { tag, attributes }. It needs no page, so it also works
// on a server and for writing SVG as text.
export function describePart(part) {
  const kind = getKind(part);
  const attributes = getAttributes(kind, part[kind]);
  if (kind === 'line') attributes['stroke-linecap'] = 'round';
  if (part.round) {
    // A thick outline with round corners makes the whole poly fatter and rounder.
    attributes['stroke-width'] = part.round;
    attributes['stroke-linejoin'] = 'round';
  }
  return { tag: TAGS[kind], attributes };
}

// The attributes that change while a shape moves.
function getAttributes(kind, numbers) {
  if (kind === 'poly') return { points: numbers.map(print).join(' ') };
  if (kind === 'dot') {
    const [x, y, radius] = numbers;
    // A bouncing spring can push the radius below 0, which SVG does not allow.
    return { cx: print(x), cy: print(y), r: print(Math.max(0, radius)) };
  }
  const [x1, y1, x2, y2, thickness] = numbers;
  // A line with no length can vanish, so it always keeps a tiny bit.
  return { x1: print(x1), y1: print(y1), x2: print(x2 + 0.01), y2: print(y2), 'stroke-width': print(thickness) };
}

function print(number) {
  return number.toFixed(2);
}

export function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NAMESPACE, tag);
  setAttributes(element, attributes);
  return element;
}

export function drawShape(element, kind, numbers) {
  setAttributes(element, getAttributes(kind, numbers));
}

function setAttributes(element, attributes) {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
}
