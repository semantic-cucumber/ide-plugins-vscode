import type { ScenarioOutcome } from '@semantic-cucumber/cucumber/lsp-protocol';

import type { RunEvent } from './environment-events';

type RunFailure = Extract<RunEvent, { kind: 'failure' }>;

/** How the run the composer launched ended: well, or why not and what to do about it. */
export type ObservedRunEnd = { readonly ok: true } | { readonly ok: false; readonly cause?: string; readonly action?: string; readonly details: readonly string[] };

/** The run's own diagnosis first, then its scenario's message, else the last lines it printed. */
export function observedRunEnd(outcome: ScenarioOutcome | undefined, failure: RunFailure | undefined, tail: readonly string[]): ObservedRunEnd {
  if (failure !== undefined) return { ok: false, cause: failure.cause ?? failure.reason, ...(failure.action === undefined ? {} : { action: failure.action }), details: failure.tail };
  if (outcome?.kind === 'passed') return { ok: true };
  if (outcome?.kind === 'failed' || outcome?.kind === 'errored') return { ok: false, cause: outcome.message, details: [] };
  return { ok: false, details: tail };
}

/** The last lines of a run's output that say something, read as the chunks come. */
export class OutputTail {
  private kept: string[] = [];

  constructor(private readonly size: number) {}

  push(text: string): void {
    const said = text.split('\n').map((line) => line.trimEnd()).filter((line) => line.trim() !== '');
    this.kept = [...this.kept, ...said].slice(-this.size);
  }

  lines(): readonly string[] {
    return this.kept;
  }
}
