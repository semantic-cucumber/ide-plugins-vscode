import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { runTests } from '@vscode/test-electron';

/** Uses the installed VS Code when there is one, rather than downloading another. */
const INSTALLED = '/Applications/Visual Studio Code.app/Contents/MacOS/Code';

void runTests({
  ...(existsSync(INSTALLED) ? { vscodeExecutablePath: INSTALLED } : {}),
  extensionDevelopmentPath: resolve('.'),
  extensionTestsPath: resolve('dist-test/suite.js'),
  launchArgs: [resolve('test/integration/workspace'), '--disable-extensions', '--skip-welcome', '--skip-release-notes'],
}).catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
