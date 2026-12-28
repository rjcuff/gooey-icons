import { createCopyButton } from '../copyButton.js';

// The bottom of a card: the name, a copy button and View code.
export function createCardFooter({ name, getCode, onOpen }) {
  const title = document.createElement('h3');
  title.textContent = name;

  const copyButton = createCopyButton({
    label: `Copy ${name}`,
    tooltip: 'Copy React code',
    getText: getCode,
    onFail: onOpen, // there the code can be copied by hand
  });

  const codeButton = createButton('code-button', `View code for ${name}`);
  codeButton.textContent = 'View code';
  codeButton.addEventListener('click', onOpen);

  const footer = document.createElement('div');
  footer.className = 'card-footer';
  footer.append(title, copyButton.element, codeButton);
  return { footer, codeButton };
}

export function createButton(className, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  return button;
}
