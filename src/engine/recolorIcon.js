const TOO_CLOSE = 120; // colors less different than this are hard to tell apart

// Returns a copy of the icon in another main color. If the details on top would vanish
// against the new color, they get the icon's original color instead.
export function recolorIcon(icon, color) {
  if (color === icon.color || !icon.mark) return { ...icon, color };
  return { ...icon, color, mark: isClose(icon.mark, color) ? icon.color : icon.mark };
}

// Adds up how far apart the red, green and blue are. Black to white is 765.
function isClose(colorA, colorB) {
  const a = toRgb(colorA);
  const b = toRgb(colorB);
  const difference = a.reduce((sum, channel, i) => sum + Math.abs(channel - b[i]), 0);
  return difference < TOO_CLOSE;
}

// '#ff4a1c' becomes [255, 74, 28].
export function toRgb(color) {
  return [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
}
