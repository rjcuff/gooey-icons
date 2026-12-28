import { printIcon } from './printIcon.js';

// The real engine files as text, so this code can never go out of date.
const ENGINE_FILES = import.meta.glob('../../src/engine/*.js', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const ENGINE = Object.values(ENGINE_FILES).map(removeModuleLines).join('\n');

const BUTTON_STYLE = 'border: 0; padding: 0; background: none; cursor: pointer; touch-action: manipulation';

// One snippet that works alone, without the package. A module script keeps its names to
// itself, so two snippets on a page do not clash. Each one takes the first button for its
// icon that is still empty.
export function getHtmlCode(icon) {
  const button = `button[data-goo-icon="${icon.name}"]:empty`;
  return `<button type="button" data-goo-icon="${icon.name}" aria-label="${icon.name}" style="${BUTTON_STYLE}"></button>

<script type="module">
const icon = ${printIcon(icon)};

${ENGINE}
createIcon(document.querySelector('${button}'), icon, { size: 96 });
</script>
`;
}

// All files end up in one script, so nothing needs importing or exporting.
// Comments go too, which makes it half as long.
function removeModuleLines(code) {
  return code
    .replace(/^import [^;]*;\n/gm, '')
    .replace(/^export /gm, '')
    .replace(/^ *\/\/.*\n/gm, '')
    .trim();
}
