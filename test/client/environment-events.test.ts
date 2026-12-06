import { describe, expect, it } from 'vitest';

import { keptEnvironmentLabel, RunOutputReader } from '../../src/client/environment-events';

describe('the output of a run from the IDE', () => {
  it('shows the run’s own lines and keeps the lines meant for a machine out of it', () => {
    const reader = new RunOutputReader();

    const read = reader.push('Paths a.feature:3: 1 scenario of 208.\n@@PLAN@@{"phases":["up","scenarios"]}\n1 scenario (1 passed)\n');

    expect(read.text).toBe('Paths a.feature:3: 1 scenario of 208.\n1 scenario (1 passed)\n');
  });

  it('tells what the run does with the environment, in the library’s own sentence', () => {
    const read = new RunOutputReader().push('@@ENV@@{"environment":"cold","label":"démarrage à froid","message":"Démarrage à froid."}\n');

    expect(read.events).toEqual([{ kind: 'environment', environment: 'cold', label: 'démarrage à froid', message: 'Démarrage à froid.' }]);
  });

  it('tells when the scenarios begin: the environment is ready', () => {
    const read = new RunOutputReader().push('@@PHASE@@{"phase":"scenarios","total":1,"at":5}\n');

    expect(read.events).toEqual([{ kind: 'scenarios' }]);
  });

  it('tells the environment kept, its name and session file', () => {
    const line = '@@ENV@@{"environment":"kept","name":"orders","sessionFile":"/s/environment.json","idleMinutes":10,"message":"m"}\n';

    expect(new RunOutputReader().push(line).events).toEqual([
      { kind: 'kept', name: 'orders', sessionFile: '/s/environment.json', idleMinutes: 10 },
    ]);
  });

  it('follows each step of the scenario as it begins and ends', () => {
    const read = new RunOutputReader().push(
      '@@STEP@@{"scenario":"s","index":0,"total":2,"text":"a session is ongoing","status":"running"}\n@@STEP@@{"scenario":"s","index":0,"total":2,"text":"a session is ongoing","status":"passed","durationMs":120}\n',
    );

    expect(read.events).toEqual([
      { kind: 'step', index: 0, total: 2, text: 'a session is ongoing', status: 'running' },
      { kind: 'step', index: 0, total: 2, text: 'a session is ongoing', status: 'passed', durationMs: 120 },
    ]);
  });

  it('carries why a step failed', () => {
    const read = new RunOutputReader().push('@@STEP@@{"scenario":"s","index":1,"total":2,"text":"t","status":"failed","durationMs":3,"message":"no row"}\n');

    expect(read.events).toEqual([{ kind: 'step', index: 1, total: 2, text: 't', status: 'failed', durationMs: 3, message: 'no row' }]);
  });

  it('tells why the run stopped outside its scenarios, with what to do about it', () => {
    const line = '@@FAIL@@{"step":"scenarios","reason":"BeforeAll failed","tail":["a","b"],"facts":{},"diagnosis":{"cause":"Kafka is down","action":"Start it"}}\n';

    expect(new RunOutputReader().push(line).events).toEqual([{ kind: 'failure', reason: 'BeforeAll failed', cause: 'Kafka is down', action: 'Start it', tail: ['a', 'b'] }]);
  });

  it('reads a line cut across two chunks once whole', () => {
    const reader = new RunOutputReader();

    const first = reader.push('@@ENV@@{"environment":"co');
    const second = reader.push('ld","message":"m"}\nnext\n');

    expect(first).toEqual({ text: '', events: [] });
    expect(second.events).toHaveLength(1);
    expect(second.text).toBe('next\n');
  });

  it('gives back what is left once the run ends', () => {
    const reader = new RunOutputReader();
    reader.push('no newline at the end');

    expect(reader.end().text).toBe('no newline at the end');
  });
});

describe('the kept environment in the status bar', () => {
  const MINUTE = 60_000;
  const kept = { name: 'orders', idleMinutes: 10 };

  it('says when it stops, counted from the last run', () => {
    expect(keptEnvironmentLabel(kept, { lastRunAt: 0 }, 3 * MINUTE)).toBe('orders · 7 min');
  });

  it('never counts below a minute while it still stands', () => {
    expect(keptEnvironmentLabel(kept, { lastRunAt: 0 }, 9.9 * MINUTE)).toBe('orders · 1 min');
  });

  it('does not count while a run uses it', () => {
    expect(keptEnvironmentLabel(kept, { lastRunAt: 0, runningPid: 12 }, 30 * MINUTE)).toBe('orders · running');
  });

  it('is gone when no environment is kept', () => {
    expect(keptEnvironmentLabel(kept, undefined, 0)).toBeUndefined();
  });
});
