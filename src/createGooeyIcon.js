import { createElement, forwardRef, useEffect, useId, useImperativeHandle, useRef } from 'react';
import { createMotion } from './engine/createMotion.js';
import { describePart } from './engine/drawShapes.js';
import { getGooFilter, getMarkFilter } from './engine/gooFilter.js';
import { listenForTrigger } from './engine/listenForTrigger.js';
import { recolorIcon } from './engine/recolorIcon.js';

// Turns a drawing into a React component. React draws the icon at rest, so it is there on
// the first paint and works on a server. After that the engine only moves the shapes.
//
// The props are explained in index.d.ts.
export function createGooeyIcon(icon) {
  const GooeyIcon = forwardRef(function GooeyIcon(props, ref) {
    const { size = 32, color, goo = icon.goo ?? 0.5, trigger = 'hover', label, ...svgProps } = props;
    const look = recolorIcon(icon, color ?? icon.color);
    const svg = useRef(null);
    const motion = useRef(null);
    useImperativeHandle(ref, () => svg.current, []);

    // Every icon brings its own filters, so they leave the page together with it.
    const id = `gooey-${useId().replace(/\W/g, '')}`;
    const filters = getGooFilter(id, goo) + getMarkFilter(`${id}-mark`);

    useEffect(() => {
      const body = svg.current.lastElementChild;
      const [gooLayer, markLayer] = body.children;
      motion.current = createMotion({ body, gooLayer, markLayer }, icon);

      // Inside a button or link, hovering or focusing that plays the icon.
      const area = svg.current.closest('button, a, label, [role="button"]') ?? svg.current;
      const cleanup = new AbortController();
      listenForTrigger(trigger, area, area, motion.current, cleanup.signal);
      return () => {
        cleanup.abort();
        motion.current.destroy();
      };
    }, [trigger]);

    useEffect(() => motion.current.setGoo(goo), [goo, trigger]);

    const accessibility = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
    return createElement(
      'svg',
      { viewBox: '0 0 64 64', width: size, height: size, overflow: 'visible', ...accessibility, ...svgProps, ref: svg },
      createElement('defs', { dangerouslySetInnerHTML: { __html: filters } }),
      createElement(
        'g',
        null,
        createLayer(id, look.color, icon.parts.filter((part) => !part.top)),
        createLayer(`${id}-mark`, look.mark, icon.parts.filter((part) => part.top)),
      ),
    );
  });
  GooeyIcon.displayName = `Gooey${icon.name}`;
  return GooeyIcon;
}

function createLayer(filterId, color, parts) {
  const shapes = parts.map((part, i) => {
    const { tag, attributes } = describePart(part);
    return createElement(tag, { key: i, ...toReactNames(attributes) });
  });
  return createElement('g', { filter: `url(#${filterId})`, fill: color, stroke: color, strokeWidth: 0 }, shapes);
}

// React writes stroke-width as strokeWidth.
function toReactNames(attributes) {
  const rename = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
  return Object.fromEntries(Object.entries(attributes).map(([name, value]) => [rename(name), value]));
}
