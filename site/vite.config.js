import { fileURLToPath } from 'node:url';
import { seo } from './seo.js';

const getPath = (path) => fileURLToPath(new URL(path, import.meta.url));

export default {
  plugins: [seo()],
  esbuild: { jsx: 'automatic' },
  // The components import the package by name, as people will. Here that is the src/ next door.
  resolve: {
    alias: [
      { find: 'gooey-icons/vanilla', replacement: getPath('../src/vanilla.js') },
      { find: 'gooey-icons', replacement: getPath('../src/index.js') },
    ],
    dedupe: ['react'], // src/ has no React of its own
  },
  // The page lives in site/ and uses the icons in src/, so let Vite read both.
  server: { fs: { allow: ['..'] } },
};
