import { getSvgCode } from '../formats/svg.js';

const addresses = new Map();

// Still pictures of the icons. Each is made the first time it is needed, then reused.
export function showPicture(image, icon) {
  if (!addresses.has(icon)) {
    addresses.set(icon, `data:image/svg+xml,${encodeURIComponent(getSvgCode(icon))}`);
  }
  image.src = addresses.get(icon);
}
