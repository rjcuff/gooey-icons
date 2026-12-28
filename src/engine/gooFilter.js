// The goo look, made in two moves:
//   1. Blur the shapes, so shapes that are close bleed into each other.
//   2. Turn each see-through pixel fully solid or fully clear. The bleed becomes a neck.
//      Only the last row of numbers does this. It changes how see-through a pixel is.
// Then a darker copy ("side") goes underneath, which makes the goo look thick. The bright
// "top" is the same shape moved up and cut to fit inside the original.
//
// goo is how runny it is, from 0 to 1. More goo is more blur, so necks reach further.
export function getGooFilter(id, goo) {
  const blur = Number((1.4 + 2 * goo).toFixed(2));
  return `<filter id="${id}" ${FILTER_AREA}>
  <feGaussianBlur stdDeviation="${blur}"/>
  <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="shape"/>
  <feColorMatrix in="shape" values=".78 0 0 0 0  0 .74 0 0 0  0 0 .82 0 0  0 0 0 1 0" result="side"/>
  <feOffset in="shape" dy="-3.2" result="up"/>
  <feComposite in="up" in2="shape" operator="in" result="top"/>
  <feMerge><feMergeNode in="side"/><feMergeNode in="top"/></feMerge>
</filter>`;
}

// The same trick without the darker copy, for the marks drawn on top.
export function getMarkFilter(id) {
  return `<filter id="${id}" ${FILTER_AREA}>
  <feGaussianBlur stdDeviation="1.6"/>
  <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/>
</filter>`;
}

// Bigger than the 64 x 64 board, so stretched shapes are not cut off.
const FILTER_AREA =
  'filterUnits="userSpaceOnUse" x="-24" y="-24" width="112" height="112" color-interpolation-filters="sRGB"';

// These two put a filter on the page and return its address. Icons with the same goo
// share one filter, and no icon ever changes a filter another one uses.
export function shareGooFilter(goo) {
  const percent = Math.round(goo * 100); // so there are never more than 101 filters
  return addOnce(`gooey-${percent}`, (id) => getGooFilter(id, percent / 100));
}

export function shareMarkFilter() {
  return addOnce('gooey-mark', getMarkFilter);
}

function addOnce(id, getFilter) {
  if (!document.getElementById(id)) {
    const svg = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">${getFilter(id)}</svg>`;
    document.body.insertAdjacentHTML('afterbegin', svg);
  }
  return `url(#${id})`;
}
