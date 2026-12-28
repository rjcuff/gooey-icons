import { createMotion } from './createMotion.js';
import { createSvgElement, describePart } from './drawShapes.js';
import { shareGooFilter, shareMarkFilter } from './gooFilter.js';
import { listenForTrigger } from './listenForTrigger.js';
import { recolorIcon } from './recolorIcon.js';

// Draws an icon inside element, for example a button, and makes it play.
//
// Options, all optional:
//   size             width and height in px
//   color            any CSS color, or null for the icon's own
//   goo              how runny it is, from 0 to 1
//   trigger          when it plays: 'hover', 'click', or 'none' to do it all yourself
//   hoverArea        play while the mouse is anywhere over this element, for example a card
//   switchesOnHover  see createMotion.js
//
// Returns:
//   svg              the drawing
//   play, stop       play from your own code, and let go again
//   playOnce         both, one after the other
//   switchShape      true shows the second drawing, false the first
//   update           change size, color or goo, for example update({ goo: 0.8 })
//   destroy          removes the icon and all its listeners
export function createIcon(element, icon, options = {}) {
  const { trigger = 'hover', hoverArea = element, switchesOnHover } = options;
  const { svg, ...layers } = createSvg(icon);
  element.append(svg);

  const motion = createMotion(layers, icon, { switchesOnHover });
  const cleanup = new AbortController();
  listenForTrigger(trigger, element, hoverArea, motion, cleanup.signal);

  let look = { size: 32, color: null, goo: icon.goo ?? 0.5 };

  function update(changes) {
    const isGiven = ([, value]) => value !== undefined;
    look = { ...look, ...Object.fromEntries(Object.entries(changes).filter(isGiven)) };
    const { color, mark } = recolorIcon(icon, look.color ?? icon.color);
    setColor(layers.gooLayer, color);
    setColor(layers.markLayer, mark ?? 'none');
    layers.gooLayer.setAttribute('filter', shareGooFilter(look.goo));
    motion.setGoo(look.goo);
    svg.setAttribute('width', look.size);
    svg.setAttribute('height', look.size);
  }

  function destroy() {
    cleanup.abort();
    motion.destroy();
    svg.remove();
  }

  const { size, color, goo } = options;
  update({ size, color, goo });
  const { play, stop, playOnce, switchShape } = motion;
  return { svg, play, stop, playOnce, switchShape, update, destroy };
}

function createSvg(icon) {
  const svg = createSvgElement('svg', { viewBox: '0 0 64 64', overflow: 'visible', 'aria-hidden': 'true' });
  const body = createSvgElement('g');
  const gooLayer = createSvgElement('g', { 'stroke-width': 0 });
  const markLayer = createSvgElement('g', { 'stroke-width': 0, filter: shareMarkFilter() });
  for (const part of icon.parts) {
    const { tag, attributes } = describePart(part);
    (part.top ? markLayer : gooLayer).append(createSvgElement(tag, attributes));
  }
  body.append(gooLayer, markLayer);
  svg.append(body);
  return { svg, body, gooLayer, markLayer };
}

function setColor(layer, color) {
  layer.setAttribute('fill', color);
  layer.setAttribute('stroke', color);
}
