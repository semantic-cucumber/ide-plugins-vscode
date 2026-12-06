import { describe, expect, it } from 'vitest';
import { savingOf } from '../../src/client/written-files';

describe('the files an assistant wrote, saved once written', () => {
  it('saves every file it wrote or created, each once', () => {
    expect(savingOf(['file:///steps/order.steps.ts', 'file:///semantics/systems/refunds.ts', 'file:///steps/order.steps.ts'], new Set())).toEqual({
      save: ['file:///steps/order.steps.ts', 'file:///semantics/systems/refunds.ts'],
      leftUnsaved: [],
    });
  });

  // Saving it would write to the disk what the author was still typing, which they never asked for.
  it('leaves unsaved a file that held changes of the author before the assistant wrote into it', () => {
    expect(savingOf(['file:///steps/order.steps.ts', 'file:///semantics/systems/refunds.ts'], new Set(['file:///steps/order.steps.ts']))).toEqual({
      save: ['file:///semantics/systems/refunds.ts'],
      leftUnsaved: ['file:///steps/order.steps.ts'],
    });
  });
});
