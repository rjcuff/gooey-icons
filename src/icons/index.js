import {
  home, search, settings, add, view, edit, menu, refresh, lock, apps, next, sliders, trash,
} from './basics.js';
import {
  play, mic, upload, folder, camera, sound, video, download, image, music, chart,
} from './media.js';
import {
  sun, bolt, fire, cloud, moon, flower, water,
} from './nature.js';
import {
  heart, bell, mail, send, user, bookmark, star, like, calendar, smile, share, clock,
  phone, chat,
} from './people.js';
import {
  rocket, pin, cart, wifi, card, battery, gift, crown, coffee,
} from './things.js';

export * from './basics.js';
export * from './media.js';
export * from './nature.js';
export * from './people.js';
export * from './things.js';

// Every icon is a few fat shapes on a 64 x 64 board. The goo filter melts them together.
//
// A shape is a list of numbers:
//   dot   [x, y, radius]
//   line  [x1, y1, x2, y2, thickness]   (always has round ends)
//   poly  [x1, y1, x2, y2, ...]         (corners get rounded by the goo)
//
// That list is the rest shape: how it looks when nothing is happening.
//
// pull   where the shape stretches to while the icon plays (hover, touch or key down)
// on     optional: a second drawing to settle into while the icon plays, for icons with
//        an onName (plus to check, play to pause). Pull is then only a quick burst.
// slow   optional: above 1 makes the shape trail behind the others
// top    optional: true draws it above the goo, in the `mark` color
// round  optional: makes a poly fatter, with corners this round
//
// Three more are for the whole icon, all optional:
//   goo    how runny it is, from 0 to 1. 0.5 if left out.
//   turn   how many degrees the shapes travel around the middle while it plays
//   swing  how hard it swings when it lets go. Below 0 swings the other way first.

// All of them, in the order of the wall. Neighbors have different colors. A new icon
// needs its name here, and in src/index.js and the two .d.ts files next to it.
export const icons = [
  heart, home, search, bell, settings, play,
  sun, mail, rocket, add, bolt, send,
  view, mic, edit, user, upload, pin,
  cart, bookmark, menu, refresh, star, wifi,
  fire, card, folder, cloud, battery, like,
  lock, apps, gift, calendar, moon, camera,
  sound, next, smile, flower, share, water,
  video, clock, download, phone, chat, crown,
  coffee, sliders, image, music, chart, trash,
];
