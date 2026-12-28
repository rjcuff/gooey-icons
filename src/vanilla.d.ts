/** One shape: a dot [x, y, radius], a line [x1, y1, x2, y2, thickness] or a poly [x1, y1, x2, y2, ...]. */
type Shape = { dot: number[] } | { line: number[] } | { poly: number[] };

export type Part = Shape & {
  /** Where the shape stretches to while the icon plays. As many numbers as the shape. */
  pull: number[];
  /** A second drawing to settle into while the icon plays. */
  on?: number[];
  /** Above 1 makes the shape trail behind the others. */
  slow?: number;
  /** Draws the shape above the goo, in the mark color. */
  top?: boolean;
  /** Makes a poly fatter, with corners this round. */
  round?: number;
};

/** An icon as data, on a board of 64 x 64. */
export interface Drawing {
  name: string;
  onName?: string;
  color: string;
  mark?: string;
  goo?: number;
  turn?: number;
  swing?: number;
  parts: Part[];
}

export interface Look {
  /** Width and height in px. 32 if left out. */
  size?: number;
  /** Any CSS color, or null for the icon's own. */
  color?: string | null;
  /** How runny the goo is, from 0 (thick) to 1 (runny). 0.5 if left out. */
  goo?: number;
}

export interface IconOptions extends Look {
  /** When it plays. 'none' leaves it to play and stop. 'hover' if left out. */
  trigger?: 'hover' | 'click' | 'none';
  /** Play while the mouse is over this element, which can be bigger than the icon's own. */
  hoverArea?: Element;
  /** False keeps an icon with two drawings on the first one, until you call switchShape. */
  switchesOnHover?: boolean;
}

export interface Icon {
  svg: SVGSVGElement;
  /** Stretches, until you call stop. */
  play(): void;
  stop(): void;
  /** Stretches and lets go by itself. */
  playOnce(): void;
  /** For icons with two drawings: true shows the second one, false the first. */
  switchShape(isOn: boolean): void;
  update(look: Look): void;
  /** Removes the icon and all its listeners. */
  destroy(): void;
}

/** Draws an icon inside element. */
export function createIcon(element: Element, drawing: Drawing, options?: IconOptions): Icon;

/** Every drawing in one list. */
export const icons: Drawing[];

export const heart: Drawing;
export const home: Drawing;
export const search: Drawing;
export const bell: Drawing;
export const settings: Drawing;
export const play: Drawing;
export const sun: Drawing;
export const mail: Drawing;
export const rocket: Drawing;
export const add: Drawing;
export const bolt: Drawing;
export const send: Drawing;
export const view: Drawing;
export const mic: Drawing;
export const edit: Drawing;
export const user: Drawing;
export const upload: Drawing;
export const pin: Drawing;
export const cart: Drawing;
export const bookmark: Drawing;
export const menu: Drawing;
export const refresh: Drawing;
export const star: Drawing;
export const wifi: Drawing;
export const fire: Drawing;
export const card: Drawing;
export const folder: Drawing;
export const cloud: Drawing;
export const battery: Drawing;
export const like: Drawing;
export const lock: Drawing;
export const apps: Drawing;
export const gift: Drawing;
export const calendar: Drawing;
export const moon: Drawing;
export const camera: Drawing;
export const sound: Drawing;
export const next: Drawing;
export const smile: Drawing;
export const flower: Drawing;
export const share: Drawing;
export const water: Drawing;
export const video: Drawing;
export const clock: Drawing;
export const download: Drawing;
export const phone: Drawing;
export const chat: Drawing;
export const crown: Drawing;
export const coffee: Drawing;
export const sliders: Drawing;
export const image: Drawing;
export const music: Drawing;
export const chart: Drawing;
export const trash: Drawing;
