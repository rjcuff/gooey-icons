import { PACKAGE_NAME } from './project.js';

// One tab per line: the name on the tab, then the command it shows.
export const INSTALL_COMMANDS = {
  npm: `npm install ${PACKAGE_NAME}`,
  pnpm: `pnpm add ${PACKAGE_NAME}`,
  Yarn: `yarn add ${PACKAGE_NAME}`,
  Bun: `bun add ${PACKAGE_NAME}`,
  Deno: `deno add npm:${PACKAGE_NAME}`,
};
