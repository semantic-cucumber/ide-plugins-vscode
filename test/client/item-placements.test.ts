import { describe, expect, it } from 'vitest';

import { ItemPlacements } from '../../src/client/item-placements';

describe('where the author put the items an observed run gave', () => {
  it('sends nothing while the author moved nothing', () => {
    expect(new ItemPlacements().asScenario()).toEqual({});
  });

  it('keeps the last box an item was dropped on', () => {
    const placements = new ItemPlacements();
    placements.assign('2:0', 3);
    placements.assign('2:0', 5);
    expect(placements.asScenario()).toEqual({ assignments: [{ item: '2:0', line: 5 }] });
  });

  it('takes an item the author dropped back off its box, without detaching it', () => {
    const placements = new ItemPlacements();
    placements.assign('2:0', 3);
    placements.detach('2:0');
    expect(placements.asScenario()).toEqual({});
  });

  it('detaches an item the author never dropped: one a Given touched, placed on its box', () => {
    const placements = new ItemPlacements();
    placements.detach('1:0');
    expect(placements.asScenario()).toEqual({ detached: ['1:0'] });
  });

  it('places again an item detached then dropped on a box', () => {
    const placements = new ItemPlacements();
    placements.detach('1:0');
    placements.assign('1:0', 4);
    expect(placements.asScenario()).toEqual({ assignments: [{ item: '1:0', line: 4 }] });
  });

  it('forgets everything for the items of a new run', () => {
    const placements = new ItemPlacements();
    placements.assign('2:0', 3);
    placements.detach('1:0');
    placements.clear();
    expect(placements.asScenario()).toEqual({});
  });
});

describe('an item dropped on a column, which added a step for it', () => {
  it('gives back the step it added when detached, for the composer to remove it', () => {
    const placements = new ItemPlacements();
    placements.assignToAddedStep('2:0', 5, 'a checkout is created');

    expect(placements.detach('2:0')).toEqual({ line: 5, phrase: 'a checkout is created' });
    expect(placements.asScenario()).toEqual({});
  });

  it('keeps the step another item was dropped on since', () => {
    const placements = new ItemPlacements();
    placements.assignToAddedStep('2:0', 5, 'a checkout is created');
    placements.assign('2:1', 5);

    expect(placements.detach('2:0')).toBeUndefined();
  });

  it('gives back nothing for an item dropped on a step the author wrote', () => {
    const placements = new ItemPlacements();
    placements.assign('2:0', 3);

    expect(placements.detach('2:0')).toBeUndefined();
  });

  it('moves the boxes below a step added above them, and back up when it is removed', () => {
    const placements = new ItemPlacements();
    placements.assign('2:0', 4);
    placements.assignToAddedStep('1:0', 2, 'a stock exists');
    expect(placements.asScenario().assignments).toEqual([{ item: '2:0', line: 5 }, { item: '1:0', line: 2 }]);

    placements.stepRemoved(placements.detach('1:0')!.line);
    expect(placements.asScenario()).toEqual({ assignments: [{ item: '2:0', line: 4 }] });
  });
});
