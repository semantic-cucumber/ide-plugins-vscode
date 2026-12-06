import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as vscode from 'vscode';
import type { LanguageClient } from 'vscode-languageclient/node';
import type { Requests, ScenarioItem, ScenarioOutcome } from '@semantic-cucumber/cucumber/lsp-protocol';

import { RunOutputReader, type RunEvent } from './environment-events';
import type { EnvironmentChip } from './environment-chip';
import type { KeptEnvironmentStatus } from './kept-environment-status';
import type { LanguageClients } from './language-clients';
import { observedRunEnd, OutputTail, type ObservedRunEnd } from './observed-run';
import { modelWrittenBy, runArguments, runTargets } from './run-plan';
import { serverScript } from './server-launch';

/** Apart from the full run's reports: a run of one scenario must not replace the model of all the others. */
const IDE_REPORTS = join('reports', 'ide');

interface Played {
  readonly root: string;
  readonly client: LanguageClient;
  /** What `run` takes: the feature, a scenario or an example row (`file:line`). */
  readonly target: string;
}

/**
 * The scenarios in VS Code's Testing view, as the server lists them, run by the project's own `semantic-cucumber run`
 * — environment, run, frozen model — then marked as the server reads that model. One run at a time: the environment
 * is one.
 */
export class ScenarioTests implements vscode.Disposable {
  private readonly controller = vscode.tests.createTestController('semanticCucumber', 'Semantic Cucumber');
  private readonly played = new WeakMap<vscode.TestItem, Played>();
  private running: ChildProcess | undefined;
  private readonly subscriptions: vscode.Disposable[];

  constructor(
    private readonly clients: LanguageClients,
    private readonly keptEnvironment: KeptEnvironmentStatus,
    private readonly chip: EnvironmentChip,
  ) {
    this.controller.createRunProfile(vscode.l10n.t('Run'), vscode.TestRunProfileKind.Run, async (request, token) => {
      await this.run(request, token);
    }, true);
    this.controller.refreshHandler = () => this.refresh();
    const features = vscode.workspace.createFileSystemWatcher('**/*.feature');
    const refresh = () => void this.refresh();
    this.subscriptions = [features, features.onDidCreate(refresh), features.onDidDelete(refresh), vscode.workspace.onDidSaveTextDocument((document) => document.uri.path.endsWith('.feature') && refresh()), clients.onDidStart(refresh)];
  }

  dispose(): void {
    this.subscriptions.forEach((subscription) => subscription.dispose());
    this.running?.kill('SIGINT');
    this.controller.dispose();
  }

  /** Runs these scenarios (`file:line`, as the server names them) as the Testing view would. */
  runScenarios(targets: readonly string[]): void {
    const items = gatherAll(this.controller.items);
    const found = targets.flatMap((target) => items.filter((item) => this.played.get(item)?.target === target));
    if (found.length === 0) {
      void vscode.window.showWarningMessage(vscode.l10n.t('None of these scenarios is in the Testing view yet: save their features, then try again.'));
      return;
    }
    void this.run(new vscode.TestRunRequest([...new Set(found)]), new vscode.CancellationTokenSource().token);
  }

  /**
   * Runs, observed step by step, the scenario whose heading is at this line (lib 126): the composer migrates it from
   * what it touched. False when the Testing view does not list it.
   */
  /** The scenario run observed, what it does told to `follow` as it goes; undefined when it is not in the Testing view. */
  async observeScenarioAt(uri: vscode.Uri, line: number, follow: (event: RunEvent) => void): Promise<ObservedRunEnd | undefined> {
    const item = gatherAll(this.controller.items).find((candidate) => candidate.uri?.toString() === uri.toString() && candidate.range?.start.line === line && this.played.has(candidate));
    if (item === undefined) {
      void vscode.window.showWarningMessage(vscode.l10n.t('This scenario is not in the Testing view yet: save its feature, then try again.'));
      return undefined;
    }
    const played = await this.run(new vscode.TestRunRequest([item]), new vscode.CancellationTokenSource().token, { observe: true, follow });
    return played === undefined ? { ok: false, details: [] } : observedRunEnd(played.outcome, played.failure, played.tail);
  }

  private async refresh(): Promise<void> {
    const features = await Promise.all(
      this.clients.projects().map(async ({ root, client }) => {
        const tree = await client.sendRequest<Requests['semanticCucumber/scenarios']['result']>('semanticCucumber/scenarios', {}).catch(() => []);
        return tree.filter((feature) => feature.children.length > 0).map((feature) => this.itemOf(feature, root, client));
      }),
    );
    this.controller.items.replace(features.flat());
  }

  private itemOf(node: ScenarioItem, root: string, client: LanguageClient): vscode.TestItem {
    const uri = vscode.Uri.parse(node.uri);
    const item = this.controller.createTestItem(`${uri.toString()}#${node.target}`, node.label, uri);
    item.range = new vscode.Range(node.range.start.line, node.range.start.character, node.range.end.line, node.range.end.character);
    this.played.set(item, { root, client, target: node.target });
    item.children.replace(node.children.map((child) => this.itemOf(child, root, client)));
    return item;
  }

  private async run(request: vscode.TestRunRequest, token: vscode.CancellationToken, options: RunOptions = {}): Promise<ProjectRunEnd | undefined> {
    if (this.running !== undefined) {
      void vscode.window.showWarningMessage(vscode.l10n.t('A Semantic Cucumber run is already in progress: one environment, one run at a time.'));
      return undefined;
    }
    const excluded = new Set(request.exclude ?? []);
    const asked = (request.include ?? gather(this.controller.items)).filter((item) => !excluded.has(item));
    const testRun = this.controller.createTestRun(request);
    const byProject = new Map<string, vscode.TestItem[]>();
    for (const item of asked) {
      const root = this.played.get(item)?.root;
      if (root !== undefined) byProject.set(root, [...(byProject.get(root) ?? []), item]);
    }
    let played: ProjectRunEnd | undefined;
    try {
      for (const items of byProject.values()) {
        if (token.isCancellationRequested) break;
        played = await this.runProject(items, testRun, token, options);
      }
    } finally {
      testRun.end();
    }
    return played;
  }

  private onRunEvent(event: RunEvent, notice: EnvironmentNotice): void {
    if (event.kind === 'environment') notice.open(event.label, event.message);
    else if (event.kind === 'scenarios') notice.close();
    else if (event.kind === 'kept') this.keptEnvironment.track(event);
  }

  private async runProject(items: readonly vscode.TestItem[], testRun: vscode.TestRun, token: vscode.CancellationToken, options: RunOptions): Promise<ProjectRunEnd> {
    const { root, client } = this.played.get(items[0]!)!;
    const leaves = items.flatMap(leavesOf);
    const tail = new OutputTail(OUTPUT_TAIL_LINES);
    let failure: Extract<RunEvent, { kind: 'failure' }> | undefined;
    const fail = (message: string): ProjectRunEnd => {
      leaves.forEach((leaf) => testRun.errored(leaf, new vscode.TestMessage(message)));
      return { failure, tail: tail.lines() };
    };
    const script = serverScript(root, existsSync);
    if (script === undefined) return fail(vscode.l10n.t('@semantic-cucumber/cucumber is not installed in {0}.', root));

    leaves.forEach((leaf) => testRun.started(leaf));
    const reports = join(root, IDE_REPORTS);
    const node = vscode.workspace.getConfiguration('semanticCucumber').get('node', 'node');
    const args = [script, ...runArguments(runTargets(items.map((item) => this.played.get(item)!.target)), reports, options)];
    testRun.appendOutput(`> ${node} ${args.join(' ')}\r\n`);
    const started = Date.now();

    const environment = new EnvironmentNotice(this.chip, leaves);
    const code = await new Promise<number | null>((resolve) => {
      // The live channel (lib 071): the run says what it does with its environment in lines meant for a machine.
      const child = spawn(node, args, { cwd: root, env: { ...process.env, [LIVE_VARIABLE]: '1' } });
      this.running = child;
      const show = (text: string) => {
        tail.push(text);
        testRun.appendOutput(text.replace(/\r?\n/g, '\r\n'));
      };
      const readers = [new RunOutputReader(), new RunOutputReader()];
      const read = (reader: RunOutputReader) => (chunk: Buffer) => {
        const { text, events } = reader.push(chunk.toString());
        show(text);
        events.forEach((event) => {
          if (event.kind === 'failure') failure = event;
          this.onRunEvent(event, environment);
          options.follow?.(event);
        });
      };
      child.stdout.on('data', read(readers[0]!));
      child.stderr.on('data', read(readers[1]!));
      child.on('close', () => readers.forEach((reader) => show(reader.end().text)));
      // SIGINT, not a kill: the library tears its environment down on an interruption.
      const cancel = token.onCancellationRequested(() => child.kill('SIGINT'));
      child.on('error', (error) => {
        testRun.appendOutput(`${error.message}\r\n`);
        resolve(null);
      });
      child.on('close', (exit) => {
        cancel.dispose();
        resolve(exit);
      });
    }).finally(() => {
      this.running = undefined;
      environment.close();
      this.keptEnvironment.refresh();
    });

    const model = modelIn(reports, started);
    if (model === undefined) return fail(vscode.l10n.t('The run ended (code {0}) without writing a model: see the output.', String(code ?? '?')));
    const outcomes = await client.sendRequest<Requests['semanticCucumber/runOutcomes']['result']>('semanticCucumber/runOutcomes', {
      model: pathToFileURL(model).href,
      targets: leaves.map((leaf) => this.played.get(leaf)!.target),
    });
    leaves.forEach((leaf, index) => markOutcome(testRun, leaf, outcomes[index]?.outcome));
    return { ...(outcomes[0]?.outcome === undefined ? {} : { outcome: outcomes[0].outcome }), failure, tail: tail.lines() };
  }
}

const LIVE_VARIABLE = 'SEMANTIC_CUCUMBER_LIVE_SCENARIOS';
const OUTPUT_TAIL_LINES = 12;

interface RunOptions {
  readonly observe?: boolean;
  readonly follow?: (event: RunEvent) => void;
}

/** What a run of one project ended with, for the composer that launched it. */
interface ProjectRunEnd {
  readonly outcome?: ScenarioOutcome;
  readonly failure: Extract<RunEvent, { kind: 'failure' }> | undefined;
  readonly tail: readonly string[];
}
// A reused environment answers in a second: its notice stays long enough to be read.
const SHORTEST_NOTICE_MS = 3_000;

/** What the run does with its environment, as a notification and a chip beside its scenarios, until they begin. */
class EnvironmentNotice {
  private finish: (() => void) | undefined;

  constructor(
    private readonly chip: EnvironmentChip,
    private readonly scenarios: readonly vscode.TestItem[],
  ) {}

  open(label: string, message: string): void {
    this.close();
    const shown = Date.now();
    this.chip.show(this.scenarios, label, message);
    vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: message }, () =>
      new Promise<void>((resolve) => {
        this.finish = () =>
          setTimeout(() => {
            this.chip.clear();
            resolve();
          }, Math.max(0, SHORTEST_NOTICE_MS - (Date.now() - shown)));
      }),
    );
  }

  close(): void {
    this.finish?.();
    this.finish = undefined;
  }
}

function markOutcome(testRun: vscode.TestRun, leaf: vscode.TestItem, outcome: ScenarioOutcome | undefined): void {
  const message = (text: string) => {
    const testMessage = new vscode.TestMessage(text);
    testMessage.location = new vscode.Location(leaf.uri!, leaf.range!);
    return testMessage;
  };
  switch (outcome?.kind) {
    case 'passed':
      return testRun.passed(leaf, outcome.durationMs);
    case 'failed':
      return testRun.failed(leaf, message(outcome.message), outcome.durationMs);
    case 'skipped':
      return testRun.skipped(leaf);
    case 'errored':
      return testRun.errored(leaf, message(outcome.message));
    case undefined:
      return testRun.skipped(leaf);
  }
}

function modelIn(folder: string, started: number): string | undefined {
  if (!existsSync(folder)) return undefined;
  const models = readdirSync(folder)
    .filter((name) => name.endsWith('.model.json'))
    .map((name) => ({ path: join(folder, name), modified: statSync(join(folder, name)).mtimeMs }));
  return modelWrittenBy(models, started);
}

function gather(collection: vscode.TestItemCollection): vscode.TestItem[] {
  const items: vscode.TestItem[] = [];
  collection.forEach((item) => items.push(item));
  return items;
}

/** The scenarios and example rows an item stands for: a feature or an outline is marked through its children. */
function leavesOf(item: vscode.TestItem): vscode.TestItem[] {
  const children = gather(item.children);
  return children.length === 0 ? [item] : children.flatMap(leavesOf);
}

function gatherAll(collection: vscode.TestItemCollection): vscode.TestItem[] {
  const items: vscode.TestItem[] = [];
  collection.forEach((item) => items.push(item, ...gatherAll(item.children)));
  return items;
}

/**
 * `semantic-cucumber env down` in each project of the workspace (lib 074): the environment a run kept stops at once
 * instead of after its idle delay. Each project answers in the user's language; the same answer is shown once.
 */
export async function stopKeptEnvironment(): Promise<void> {
  const node = vscode.workspace.getConfiguration('semanticCucumber').get('node', 'node');
  const configurations = await vscode.workspace.findFiles('**/semantic-cucumber.json', '**/node_modules/**');
  const installed = [...new Set(configurations.map((file) => dirname(file.fsPath)))].flatMap((root) => {
    const script = serverScript(root, existsSync);
    return script === undefined ? [] : [{ root, script }];
  });
  if (installed.length === 0) {
    void vscode.window.showInformationMessage(vscode.l10n.t('No semantic-cucumber project with the library installed in this workspace.'));
    return;
  }
  const answers = await Promise.all(installed.map(({ root, script }) => environmentDown(node, root, script)));
  void vscode.window.showInformationMessage([...new Set(answers)].join(' '));
}

function environmentDown(node: string, root: string, script: string): Promise<string> {
  return new Promise((resolve) => {
    const child = spawn(node, [script, 'env', 'down'], { cwd: root, env: process.env });
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
    child.on('error', (error) => resolve(error.message));
    child.on('close', () => resolve(output.trim().split('\n').pop() ?? ''));
  });
}
