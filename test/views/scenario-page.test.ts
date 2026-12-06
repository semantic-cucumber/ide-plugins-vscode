import { describe, expect, it } from 'vitest';

import { scenarioPage } from '../../src/views/scenario-page';

const options = {
  cspSource: 'vscode-resource:',
  codiconsHref: 'icons/codicon.css',
  nonce: 'N0NCE',
  labels: { box: 'Box', sequence: 'Séquence', close: 'Échap pour fermer' },
  run: 'Last run 2026-10-16 14:03',
  stale: 'the feature changed since this run',
};
const page = scenarioPage({ box: '<div id="stage"></div>', sequence: '<div class="seq-view"></div>' }, options);
const script = /<script nonce="N0NCE">([\s\S]*)<\/script>/.exec(page)![1]!;

describe('the page of a scenario', () => {
  it("allows only its own script and the webview's icons", () => {
    expect(page).toContain("script-src 'nonce-N0NCE'");
    expect(page).toContain('font-src vscode-resource:');
    expect(page).toContain('<link rel="stylesheet" href="icons/codicon.css">');
    expect(() => new Function('acquireVsCodeApi', 'document', 'addEventListener', 'ResizeObserver', script)).not.toThrow();
  });

  it('says when the run was, and when the feature changed since', () => {
    expect(page).toContain('<span>Last run 2026-10-16 14:03</span>');
    expect(page).toContain('<span class="stale"><i class="codicon codicon-warning"></i> the feature changed since this run</span>');
  });

  it('offers the full report only when there is one', () => {
    expect(page).not.toContain('id="full"');
    expect(scenarioPage({ box: '', sequence: '' }, { ...options, fullReport: 'Open the full report' })).toContain('<a href="#" id="full">Open the full report <i class="codicon codicon-link-external"></i></a>');
  });

  it('switches between the Box and the sequence, the Box first, in the words given', () => {
    expect(page).toContain('<button type="button" data-view="box" class="on">Box</button><button type="button" data-view="sequence">Séquence</button>');
    expect(page).toContain('<div id="view-box"><div id="stage"></div></div>');
    expect(page).toContain('<div id="view-sequence" hidden><div class="seq-view"></div></div>');
    expect(page).toContain('<span class="push">Échap pour fermer</span>');
  });

  it('runs the command of a link by its index, and closes on Escape unless a payload is open', () => {
    expect(script).toContain('vscode.postMessage({ command: Number(target.dataset.command) })');
    expect(script).toContain("event.key === 'Escape' && !dialog.open");
  });
});
