import { createIcon } from '../src/vanilla.js';

const MOST = 3; // icons that can move at the same time
const SETTLE_TIME = 2200; // ms an icon needs to come to rest after it stops playing

// The cards show still pictures. A picture is swapped for a real icon
// while it plays, and back again once it rests. At rest the two look the same.
//
// A cell is any object { holder, image, icon }: the image sits inside the holder element.
export function createLiveIcons() {
  const live = new Map(); // from cell to { icon, element, timer }, the oldest first

  function play(cell) {
    const playing = live.get(cell) ?? add(cell);
    clearTimeout(playing.timer);
    playing.icon.play();
  }

  function stop(cell) {
    const playing = live.get(cell);
    if (!playing) return;
    playing.icon.stop();
    playing.timer = setTimeout(() => remove(cell), SETTLE_TIME);
  }

  function add(cell) {
    if (live.size === MOST) remove(live.keys().next().value);
    const element = document.createElement('div');
    element.className = 'live';
    const playing = { element, icon: createIcon(element, cell.icon, { trigger: 'none' }), timer: 0 };
    cell.holder.append(element);
    cell.image.style.visibility = 'hidden';
    live.set(cell, playing);
    return playing;
  }

  function remove(cell) {
    const playing = live.get(cell);
    if (!playing) return;
    clearTimeout(playing.timer);
    playing.icon.destroy();
    playing.element.remove();
    cell.image.style.visibility = '';
    live.delete(cell);
  }

  return { play, stop, remove };
}
