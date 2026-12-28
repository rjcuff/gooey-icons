// The code people copy is the very file that runs on the page, read as text by ?raw.
// It is as big as the components themselves, so the page loads this file after them.
const files = import.meta.glob('./*.jsx', { query: '?raw', import: 'default', eager: true });

export function getCode(file) {
  return files[`./${file}.jsx`];
}
