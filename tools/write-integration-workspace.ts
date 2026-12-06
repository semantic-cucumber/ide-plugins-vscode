import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { FEATURES, SOURCES } from '../test/integration/fixture-project';
import { RUN_MODEL } from '../test/integration/fixture-run-model';

/** The integration workspace is the unit tests' fixture written to disk: one project, two test levels. */
const root = 'test/integration/workspace';
rmSync(root, { recursive: true, force: true });
const LIBRARY = resolve('node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js');
/**
 * Stands for the project's `semantic-cucumber run`: no environment, it writes into `--reports` the fixture's model
 * with the scenario at line 6 passed, and the arguments it was given, for the Testing view's test to read.
 */
const FAKE_RUN = `
// The language server is the real one, that the extension was built against.
if (process.argv[2] === 'lsp') {
  import(${JSON.stringify(pathToFileURL(LIBRARY).href)});
  return;
}
const fs = require('node:fs');
const path = require('node:path');
const args = process.argv.slice(2);
const reports = args[args.indexOf('--reports') + 1];
fs.mkdirSync(reports, { recursive: true });
fs.writeFileSync(path.join(reports, 'args.json'), JSON.stringify(args));
const model = ${JSON.stringify(RUN_MODEL)};
model.execution.byScenario['orders.feature:6|A customer lists their orders'].status = 'passed';
fs.writeFileSync(path.join(reports, 'fixture.model.json'), JSON.stringify(model));
console.log('1 scenario (1 passed)');
`;

const files = [
  ...SOURCES,
  ...FEATURES,
  { path: '/p/reports/fixture.model.json', text: JSON.stringify(RUN_MODEL) },
  { path: '/p/semantic-cucumber.json', text: '{ "root": "." }' },
  { path: '/p/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js', text: FAKE_RUN },
];
for (const file of files) {
  const path = join(root, file.path.replace('/p/', ''));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, file.text);
}
