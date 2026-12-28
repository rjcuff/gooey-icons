// Fields with these values change nothing, so the code leaves them out.
const DEFAULTS = { goo: 0.5, turn: 0, swing: 0, slow: 1 };

// Writes an icon's data as the text of a JavaScript object.
export function printIcon(icon) {
  return ['{', ...getFields(icon).map(printField), '}'].join('\n');
}

function getFields(object) {
  return Object.entries(object).filter(([key, value]) => value !== undefined && value !== DEFAULTS[key]);
}

function printField([key, value]) {
  if (key !== 'parts') return `  ${key}: ${printValue(value)},`;
  // parts is a long list, so each part gets its own line.
  return ['  parts: [', ...value.map((part) => `    ${printValue(part)},`), '  ],'].join('\n');
}

function printValue(value) {
  if (typeof value === 'string') return `'${value}'`;
  // Two decimals is all the drawing uses. It turns 1.4000000000000001 into 1.4.
  if (typeof value === 'number') return String(Number(value.toFixed(2)));
  if (Array.isArray(value)) return `[${value.map(printValue).join(', ')}]`;
  if (typeof value === 'object') {
    const fields = getFields(value).map(([key, item]) => `${key}: ${printValue(item)}`);
    return `{ ${fields.join(', ')} }`;
  }
  return String(value);
}
