import { describe, expect, it } from 'vitest';

import { modelWrittenBy, runArguments, runTargets } from '../../src/client/run-plan';

describe('what a run from the IDE is asked to play', () => {
  it('names the lines of each feature, or the feature alone when it is played whole', () => {
    expect(runTargets(['features/a.feature:12', 'features/a.feature:3', 'features/b.feature', 'features/b.feature:4', 'features/a.feature:12'])).toEqual(['features/a.feature:3:12', 'features/b.feature']);
  });

  it('writes its reports apart, never serving them, and reuses the environment the last run kept (lib 074)', () => {
    expect(runArguments(['/a.feature:3'], '/p/reports/ide')).toEqual(['run', '--no-serve', '--reuse-env', '--reports', '/p/reports/ide', '/a.feature:3']);
  });

  it('observes what each step touches when the composer asks to migrate the scenario from what it saw (lib 126)', () => {
    expect(runArguments(['/a.feature:3'], '/p/reports/ide', { observe: true })).toEqual(['run', '--no-serve', '--reuse-env', '--observe', '--reports', '/p/reports/ide', '/a.feature:3']);
  });
});

describe('the model a run from the IDE wrote', () => {
  const started = 1_000;

  it('is the newest one written since the run started', () => {
    const models = [
      { path: '/p/reports/ide/a.model.json', modified: 1_500 },
      { path: '/p/reports/ide/b.model.json', modified: 2_000 },
    ];
    expect(modelWrittenBy(models, started)).toBe('/p/reports/ide/b.model.json');
  });

  it('is none when every model there is older than the run: an old one would tell how another run went', () => {
    expect(modelWrittenBy([{ path: '/p/reports/ide/orders.model.json', modified: 500 }], started)).toBeUndefined();
  });
});
