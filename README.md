<h1 align="center">Gooey icons</h1>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./.github/media/gooey-dark.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./.github/media/gooey.png">
    <source media="(prefers-color-scheme: dark)" srcset="./.github/media/gooey-dark.gif">
    <img src="./.github/media/gooey.gif" width="660" alt="Gooey: Heart, Home, Bell, Settings, Flower and Mail stretch and melt back, one after another">
  </picture>
</p>

<p align="center">
  Icons that melt. 54 of them, animated, for React and plain JavaScript.
</p>
<p align="center">
  <a href="https://gooey.ryancuff.com">Icons</a> ·
  <a href="https://gooey.ryancuff.com/#components">Components</a> ·
  <a href="./LICENSE">MIT</a>
</p>

## Install

Import icons from `gooey-icons` (React) or `gooey-icons/vanilla` (plain JavaScript).

```sh
npm install gooey-icons
```

## Use in React

Every icon is `Gooey` plus its name. It plays when you hover the button it is in.

```jsx
import { GooeyHeart } from 'gooey-icons';

export function LikeButton() {
  return (
    <button type="button" aria-label="Like">
      <GooeyHeart size={48} color="#ff7ac8" goo={0.8} />
    </button>
  );
}
```

## Make it yours

An icon is a short list of dots, lines and corners in [src/icons](./src/icons). Change the numbers, or give a drawing of your own to `createGooeyIcon`.

Inspired by [Jelly](https://github.com/minwookshin/madeofjelly).
