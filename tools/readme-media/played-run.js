#!/usr/bin/env node
// The editor's run, played from the model a real run of the scenario wrote on demo-shop's Docker stack: the animation
// needs no stack. It lasts as long as a short run, so that the editor shows the scenario running. Every other
// command, the language server included, is the library's.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
if (argv[0] === 'run') {
  const reports = argv[argv.indexOf('--reports') + 1];
  await new Promise((resolve) => setTimeout(resolve, 2500));
  mkdirSync(reports, { recursive: true });
  copyFileSync('__RUN_MODEL__', join(reports, 'demo-shop-orders.model.json'));
  console.log(`semantic-cucumber ${argv.join(' ')}`);
  console.log('✖ 1 failed, of 1 scenario');
  process.exit(1);
} else {
  await import('__LIBRARY_BIN__');
}
