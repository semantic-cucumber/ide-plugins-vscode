#!/usr/bin/env node
// A run of orders needs its Docker stack. Here `run` writes, where it is told to, the model a real run of
// run-findings.feature wrote, and keeps a pretended environment as the library announces one; `env down` stops it.
// Every other command, the language server included, is the library's.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const sessionFile = join(process.cwd(), '.kept-environment.json');
if (argv[0] === 'run') {
  // An extension that would not say where to write, nor which lines to run, would get no model: its scenario fails.
  const reports = argv.includes('--reports') ? argv[argv.indexOf('--reports') + 1] : undefined;
  if (reports === undefined || !argv.some((target) => /\.feature:\d+/.test(target))) {
    console.error(`semantic-cucumber ${argv.join(' ')}: no --reports, or no line to run`);
    process.exit(2);
  }
  mkdirSync(reports, { recursive: true });
  copyFileSync('__RUN_MODEL__', join(reports, 'demo-shop-orders.model.json'));
  if (argv.includes('--reuse-env')) {
    writeFileSync(sessionFile, JSON.stringify({ startedAt: Date.now(), lastRunAt: Date.now() }));
    console.log(`@@ENV@@${JSON.stringify({ environment: 'kept', name: 'orders', sessionFile, idleMinutes: 10, message: 'The environment stays up 10 min for the next runs.' })}`);
  }
  console.log(`semantic-cucumber ${argv.join(' ')}`);
  console.log('✖ 1 failed, of 2 scenarios');
  process.exit(1);
} else if (argv[0] === 'env') {
  rmSync(sessionFile, { force: true });
  console.log('Environment stopped.');
  process.exit(0);
} else {
  await import('__LIBRARY_BIN__');
}
