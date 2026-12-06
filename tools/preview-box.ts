import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { BoxView, SequenceView } from '@semantic-cucumber/cucumber/lsp-protocol';

import { renderBoxView } from '../src/views/box-view-html';
import { scenarioPage } from '../src/views/scenario-page';
import { renderSequenceView } from '../src/views/sequence-view-html';
import { ViewLinks } from '../src/views/view-html';
import { DARK_MODERN } from './dark-modern';
import { serverSession } from './server-session';

/**
 * The scenario panel as a plain page, outside VS Code, in a dark theme close to VS Code's, drawn from what the
 * project's server answers: `npm run preview-box -- <project> <feature:line from the project> <out dir>`.
 */
const [root, target, out] = process.argv.slice(2);
if (root === undefined || target === undefined || out === undefined) throw new Error('Usage: preview-box <project> <feature:line> <out dir>');

async function preview(root: string, target: string, out: string): Promise<void> {
  const session = await serverSession(root);
  const box = await session.request<BoxView>('semanticCucumber/box', { target });
  const sequence = await session.request<SequenceView>('semanticCucumber/sequence', { target });
  session.close();
  if ('unavailable' in box) throw new Error(box.unavailable);

  const page = scenarioPage(
    { box: renderBoxView(box, new ViewLinks()), sequence: renderSequenceView(sequence) },
    { cspSource: "'self'", codiconsHref: 'codicon.css', nonce: 'preview', labels: { box: box.labels.box, sequence: box.labels.sequence, close: box.labels.close }, run: box.run.date, fullReport: 'Open the full report' },
  )
    .replace('acquireVsCodeApi()', '({ postMessage: (message) => console.log("postMessage", message), getState: () => undefined, setState: () => {} })')
    .replace('<style>', `<style>${DARK_MODERN}`);

  mkdirSync(out, { recursive: true });
  for (const file of ['codicon.css', 'codicon.ttf']) cpSync(`node_modules/@vscode/codicons/dist/${file}`, join(out, file));
  writeFileSync(join(out, 'box.html'), page);
  console.log(join(out, 'box.html'));
}

void preview(root, target, out);
