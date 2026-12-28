import { createCopyButton } from './copyButton.js';
import { INSTALL_COMMANDS } from './installCommands.js';
import { createTabs } from './tabs.js';

// Connects the package manager tabs, the command next to them and the copy button.
export function setUpInstallBlock() {
  const command = document.getElementById('command');
  const names = Object.keys(INSTALL_COMMANDS);

  const copyButton = createCopyButton({
    label: 'Copy install command',
    tooltip: 'Copy',
    getText: () => command.textContent,
    onFail: () => getSelection().selectAllChildren(command),
  });
  command.after(copyButton.element);

  function showCommand(name) {
    command.textContent = INSTALL_COMMANDS[name];
    // The check would be wrong now: this command has not been copied yet.
    copyButton.showCopyIcon();
  }

  createTabs(document.getElementById('install-tabs'), {
    label: 'Package manager',
    names,
    picked: names[0],
    onPick: showCommand,
  });
  showCommand(names[0]);
}
