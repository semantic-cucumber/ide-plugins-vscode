import { describe, expect, it } from 'vitest';

import { actorPage } from '../../src/views/actor-page';

describe('the page of the actor view', () => {
  const page = actorPage('<section class="actor"></section>', 'N0NCE');
  const script = /<script nonce="N0NCE">([\s\S]*)<\/script>/.exec(page)![1]!;

  it('runs only its own script, which sends the index of the link clicked', () => {
    expect(page).toContain("script-src 'nonce-N0NCE'");
    expect(page).toContain('<body><section class="actor"></section>');
    expect(() => new Function('acquireVsCodeApi', 'document', script)).not.toThrow();
    expect(script).toContain('vscode.postMessage({ command: Number(link.dataset.command) })');
  });
});
