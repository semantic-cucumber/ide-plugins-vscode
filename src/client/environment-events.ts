/** What a run tells the IDE of its environment (lib 074 · 4), read from its marker lines, never from its console. */
export type RunEvent =
  | { readonly kind: 'environment'; readonly environment: 'cold' | 'reused' | 'restarted'; readonly label: string; readonly message: string }
  | { readonly kind: 'kept'; readonly name: string; readonly sessionFile: string; readonly idleMinutes: number }
  | { readonly kind: 'scenarios' }
  | ({ readonly kind: 'step' } & LiveStep)
  | { readonly kind: 'failure'; readonly reason: string; readonly cause?: string; readonly action?: string; readonly tail: readonly string[] };

/** A step of the scenario as the run says it begins, then ends (lib 126). */
export interface LiveStep {
  readonly index: number;
  readonly total: number;
  readonly text: string;
  readonly status: string;
  readonly durationMs?: number;
  readonly message?: string;
}

export interface ReadOutput {
  readonly text: string;
  readonly events: readonly RunEvent[];
}

const MARKED = /^@@[A-Z]+@@/;
const ENVIRONMENT = '@@ENV@@';
const PHASE = '@@PHASE@@';
const STEP = '@@STEP@@';
const FAILURE = '@@FAIL@@';

/** The output of a run in chunks, cut into whole lines: the marked ones become events, the others stay text. */
export class RunOutputReader {
  private pending = '';

  push(chunk: string): ReadOutput {
    const lines = (this.pending + chunk).split('\n');
    this.pending = lines.pop() ?? '';
    return readLines(lines.map((line) => `${line}\n`));
  }

  end(): ReadOutput {
    const rest = this.pending;
    this.pending = '';
    return rest === '' ? { text: '', events: [] } : readLines([rest]);
  }
}

function readLines(lines: readonly string[]): ReadOutput {
  let text = '';
  const events: RunEvent[] = [];
  for (const line of lines) {
    if (!MARKED.test(line)) {
      text += line;
      continue;
    }
    const event = eventOf(line.trim());
    if (event !== undefined) events.push(event);
  }
  return { text, events };
}

function eventOf(line: string): RunEvent | undefined {
  try {
    if (line.startsWith(ENVIRONMENT)) return environmentEventOf(JSON.parse(line.slice(ENVIRONMENT.length)));
    if (line.startsWith(PHASE) && JSON.parse(line.slice(PHASE.length)).phase === 'scenarios') return { kind: 'scenarios' };
    if (line.startsWith(STEP)) return stepEventOf(JSON.parse(line.slice(STEP.length)));
    if (line.startsWith(FAILURE)) return failureEventOf(JSON.parse(line.slice(FAILURE.length)));
  } catch {
    return undefined;
  }
  return undefined;
}

function stepEventOf(told: Record<string, unknown>): RunEvent {
  return {
    kind: 'step',
    index: Number(told.index),
    total: Number(told.total),
    text: String(told.text),
    status: String(told.status),
    ...(told.durationMs === undefined ? {} : { durationMs: Number(told.durationMs) }),
    ...(told.message === undefined ? {} : { message: String(told.message) }),
  };
}

function failureEventOf(told: Record<string, unknown>): RunEvent {
  const diagnosis = (told.diagnosis ?? {}) as Record<string, unknown>;
  return {
    kind: 'failure',
    reason: String(told.reason),
    ...(diagnosis.cause === undefined ? {} : { cause: String(diagnosis.cause) }),
    ...(diagnosis.action === undefined ? {} : { action: String(diagnosis.action) }),
    tail: Array.isArray(told.tail) ? told.tail.map(String) : [],
  };
}

function environmentEventOf(announced: Record<string, unknown>): RunEvent | undefined {
  const { environment } = announced;
  if (environment === 'kept') {
    return { kind: 'kept', name: String(announced.name), sessionFile: String(announced.sessionFile), idleMinutes: Number(announced.idleMinutes) };
  }
  if (environment === 'cold' || environment === 'reused' || environment === 'restarted') {
    return { kind: 'environment', environment, label: String(announced.label), message: String(announced.message) };
  }
  return undefined;
}

/** The status bar's text for the kept environment: when it stops, or that a run uses it; nothing once it is gone. */
export function keptEnvironmentLabel(
  kept: { readonly name: string; readonly idleMinutes: number },
  session: { readonly lastRunAt: number; readonly runningPid?: number } | undefined,
  now: number,
): string | undefined {
  if (session === undefined) return undefined;
  if (session.runningPid !== undefined) return `${kept.name} · running`;
  const left = Math.max(1, Math.ceil((session.lastRunAt + kept.idleMinutes * 60_000 - now) / 60_000));
  return `${kept.name} · ${left} min`;
}
