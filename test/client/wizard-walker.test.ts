import { describe, expect, it, vi } from 'vitest';

vi.mock('vscode', () => ({}));

import type { LanguageClient } from 'vscode-languageclient/node';
import { WizardWalker } from '../../src/client/wizard-walker';

describe('the check of what an author typed', () => {
  it('is said refused, with why, when the server could not check it, lest the page wait for it forever', async () => {
    const client = { sendRequest: async () => { throw new Error('No assistant session s-1'); } } as unknown as LanguageClient;
    const checked = vi.fn();
    const walker = new WizardWalker(client, 's-1', () => undefined, checked);

    await walker.receive({ type: 'check', step: 'actorStep', value: 'the customer is signed in' });

    expect(checked).toHaveBeenCalledWith({ step: 'actorStep', ok: false, message: 'No assistant session s-1' });
  });
});
