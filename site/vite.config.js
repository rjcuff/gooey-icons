import { seo } from './seo.js';

export default {
  plugins: [seo()],
  // The page lives in site/ and uses the icons next door in src/, so let Vite read both.
  server: { fs: { allow: ['..'] } },
};
