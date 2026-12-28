import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
import type { Drawing } from './vanilla.js';

export interface GooeyIconProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'color' | 'ref'> {
  /** Width and height in px. 32 if left out. */
  size?: number | string;
  /** Any CSS color. The icon's own if left out. */
  color?: string;
  /** How runny the goo is, from 0 (thick) to 1 (runny). 0.5 if left out. */
  goo?: number;
  /** When it plays. Inside a button or link, that whole element counts. 'hover' if left out. */
  trigger?: 'hover' | 'click' | 'none';
  /** Read out by screen readers. Without a label they skip the icon. */
  label?: string;
}

export type GooeyIcon = ForwardRefExoticComponent<GooeyIconProps & RefAttributes<SVGSVGElement>>;

/** Turns a drawing of your own into a component. */
export function createGooeyIcon(drawing: Drawing): GooeyIcon;

export const GooeyHeart: GooeyIcon;
export const GooeyHome: GooeyIcon;
export const GooeySearch: GooeyIcon;
export const GooeyBell: GooeyIcon;
export const GooeySettings: GooeyIcon;
export const GooeyPlay: GooeyIcon;
export const GooeySun: GooeyIcon;
export const GooeyMail: GooeyIcon;
export const GooeyRocket: GooeyIcon;
export const GooeyAdd: GooeyIcon;
export const GooeyBolt: GooeyIcon;
export const GooeySend: GooeyIcon;
export const GooeyView: GooeyIcon;
export const GooeyMic: GooeyIcon;
export const GooeyEdit: GooeyIcon;
export const GooeyUser: GooeyIcon;
export const GooeyUpload: GooeyIcon;
export const GooeyPin: GooeyIcon;
export const GooeyCart: GooeyIcon;
export const GooeyBookmark: GooeyIcon;
export const GooeyMenu: GooeyIcon;
export const GooeyRefresh: GooeyIcon;
export const GooeyStar: GooeyIcon;
export const GooeyWifi: GooeyIcon;
export const GooeyFire: GooeyIcon;
export const GooeyCard: GooeyIcon;
export const GooeyFolder: GooeyIcon;
export const GooeyCloud: GooeyIcon;
export const GooeyBattery: GooeyIcon;
export const GooeyLike: GooeyIcon;
export const GooeyLock: GooeyIcon;
export const GooeyApps: GooeyIcon;
export const GooeyGift: GooeyIcon;
export const GooeyCalendar: GooeyIcon;
export const GooeyMoon: GooeyIcon;
export const GooeyCamera: GooeyIcon;
export const GooeySound: GooeyIcon;
export const GooeyNext: GooeyIcon;
export const GooeySmile: GooeyIcon;
export const GooeyFlower: GooeyIcon;
export const GooeyShare: GooeyIcon;
export const GooeyWater: GooeyIcon;
export const GooeyVideo: GooeyIcon;
export const GooeyClock: GooeyIcon;
export const GooeyDownload: GooeyIcon;
export const GooeyPhone: GooeyIcon;
export const GooeyChat: GooeyIcon;
export const GooeyCrown: GooeyIcon;
export const GooeyCoffee: GooeyIcon;
export const GooeySliders: GooeyIcon;
export const GooeyImage: GooeyIcon;
export const GooeyMusic: GooeyIcon;
export const GooeyChart: GooeyIcon;
export const GooeyTrash: GooeyIcon;
