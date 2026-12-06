import { describe, expect, it } from 'vitest';

import { composerPlacement } from '../../src/client/composer-placement';

describe('where the composer opens', () => {
  it('beside the editor on a desk screen, wide enough for both', () => {
    expect(composerPlacement('auto', 2560)).toBe('beside');
    expect(composerPlacement('auto', 1920)).toBe('beside');
  });

  it('in a tab of its own on a laptop screen, where beside leaves the Box no room', () => {
    expect(composerPlacement('auto', 1512)).toBe('tab');
    expect(composerPlacement('auto', 1728)).toBe('tab');
  });

  it('beside while the screen was never measured: the page measures it once open', () => {
    expect(composerPlacement('auto', undefined)).toBe('beside');
  });

  it('where the author said, whatever the screen', () => {
    expect(composerPlacement('beside', 1440)).toBe('beside');
    expect(composerPlacement('tab', 2560)).toBe('tab');
  });
});
