import { PACKAGE_NAME } from '../project.js';

// A button with the icon in it. Only props that differ from the icon's own are written.
export function getReactCode({ icon, color, goo }) {
  const component = `Gooey${icon.name}`;
  const props = ['size={48}'];
  if (color && color !== icon.color) props.push(`color="${color}"`);
  if (goo !== 0.5) props.push(`goo={${goo}}`);

  return `import { ${component} } from '${PACKAGE_NAME}';

export function ${icon.name}Button() {
  return (
    <button type="button" aria-label="${icon.name}">
      <${component} ${props.join(' ')} />
    </button>
  );
}
`;
}
