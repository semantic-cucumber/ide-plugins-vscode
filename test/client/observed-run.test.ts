import { describe, expect, it } from 'vitest';

import { observedRunEnd, OutputTail } from '../../src/client/observed-run';

describe('how an observed run ended, for the composer', () => {
  it('went well when its scenario passed', () => {
    expect(observedRunEnd({ kind: 'passed', durationMs: 1200 }, undefined, [])).toEqual({ ok: true });
  });

  it('failed with the cause the run diagnosed and what to do, before anything else it said', () => {
    const failure = { kind: 'failure', reason: 'BeforeAll failed', cause: 'Kafka is unreachable on localhost:9094', action: 'Start the environment', tail: ['broker down'] } as const;

    expect(observedRunEnd(undefined, failure, ['other'])).toEqual({ ok: false, cause: 'Kafka is unreachable on localhost:9094', action: 'Start the environment', details: ['broker down'] });
  });

  it('failed with the reason the run gave when it diagnosed nothing', () => {
    expect(observedRunEnd(undefined, { kind: 'failure', reason: 'BeforeAll failed', tail: [] }, [])).toEqual({ ok: false, cause: 'BeforeAll failed', details: [] });
  });

  it('failed with the message of its scenario when a step did not pass', () => {
    expect(observedRunEnd({ kind: 'failed', message: 'no ORDER_PLACED row' }, undefined, [])).toEqual({ ok: false, cause: 'no ORDER_PLACED row', details: [] });
  });

  it('failed with the last lines of its output when it told nothing else', () => {
    expect(observedRunEnd(undefined, undefined, ['line 1', 'line 2'])).toEqual({ ok: false, details: ['line 1', 'line 2'] });
  });
});

describe('the last lines a run printed', () => {
  it('keeps the last ones that say something, as they come in chunks', () => {
    const tail = new OutputTail(2);
    tail.push('first\n\nsecond\n');
    tail.push('third\n   \n');

    expect(tail.lines()).toEqual(['second', 'third']);
  });
});
