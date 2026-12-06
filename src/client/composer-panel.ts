import * as vscode from 'vscode';
import type { LanguageClient } from 'vscode-languageclient/node';
import type { ChosenUseCase, Command, ComposedScenario, ComposerView, Requests, WizardResult, WizardStart } from '@semantic-cucumber/cucumber/lsp-protocol';

import { renderComposerBox } from '../views/composer-box-html';
import { composerPage } from '../views/composer-page';
import { renderObservedBand, type ObservedTexts } from '../views/observed-html';
import { composerPlacement } from './composer-placement';
import type { RunEvent } from './environment-events';
import { ItemPlacements } from './item-placements';
import type { ObservedRunEnd } from './observed-run';
import { renderUseCaseModal, type UseCaseModalTexts } from '../views/use-case-modal';
import { insertGiven, insertThen, withoutAddedStep } from '../views/step-draft';
import { ViewLinks } from '../views/view-html';
import { isWizardStart, runCommand } from './client-commands';
import { newScenarioText, scenarioTextAt } from './composed-text';
import type { LanguageClients } from './language-clients';
import { codiconsRoot, pageSecurity } from './webview-pages';
import { applyWizardResult, startedWizard, WizardWalker, type WalkMessage } from './wizard-walker';

export const COMPOSE_SCENARIO_COMMAND = 'semanticCucumber.composeScenario';
export const NEW_SCENARIO_COMMAND = 'semanticCucumber.newScenario';

type PageMessage =
  | WalkMessage
  | { readonly type: 'ready'; readonly screenWidth?: number }
  | { readonly type: 'write' }
  | { readonly type: 'observe'; readonly useCase?: ChosenUseCase }
  | { readonly type: 'assign'; readonly item: string; readonly line: number }
  | { readonly type: 'unassign'; readonly item: string }
  | { readonly type: 'newStep'; readonly item: string; readonly keyword: 'Given' | 'Then'; readonly phrase: string }
  | { readonly type: 'edit'; readonly text: string }
  | { readonly type: 'fill' | 'present'; readonly step: number }
  | { readonly type: 'command' | 'task'; readonly index: number };

interface Composing {
  readonly client: LanguageClient;
  readonly uri: vscode.Uri;
  /** The scenario of the feature it edits, absent for a new one. */
  line?: number;
  text: string;
  /** Where the author put the observed items, sent with the text at each composing. */
  readonly placements: ItemPlacements;
  /** The use case the author said the scenario tests: what its When plays, asked no more. */
  useCase?: ChosenUseCase;
}

/** Runs the scenario whose heading is at this line, observed step by step (lib 126). */
export type ObserveScenario = (uri: vscode.Uri, line: number, follow: (event: RunEvent) => void) => Promise<ObservedRunEnd | undefined>;

// The run's model lands a moment before the server is told of it: composing again once it settled reads it.
const MODEL_SETTLED_MS = 400;
const SCREEN_WIDTH = 'composer.screenWidth';

/**
 * The composer: the page keeps the scenario's text, the server reads it at each edit and draws its Box; the scenario
 * goes into the feature when the author writes it, or when an assistant started from one of its steps finishes.
 */
export class ComposerPanel implements vscode.Disposable {
  private panel: vscode.WebviewPanel | undefined;
  private composing: Composing | undefined;
  private view: ComposerView | undefined;
  private links = new ViewLinks();
  private walker: WizardWalker | undefined;
  private observing = false;
  private readonly models = vscode.workspace.createFileSystemWatcher('**/reports/**/*.model.json');
  private settling: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly clients: LanguageClients,
    private readonly observeScenario: ObserveScenario,
    private readonly machine: vscode.Memento,
  ) {
    const composeSoon = () => {
      clearTimeout(this.settling);
      this.settling = setTimeout(() => void this.compose(), MODEL_SETTLED_MS);
    };
    this.models.onDidCreate(composeSoon);
    this.models.onDidChange(composeSoon);
  }

  /** The scenario at this line of a feature; a new one when the line is in none, or not given. */
  async open(uri: vscode.Uri, line?: number): Promise<void> {
    const client = this.clients.for(uri);
    if (client === undefined) return;
    const feature = (await vscode.workspace.openTextDocument(uri)).getText();
    const found = line === undefined ? undefined : scenarioTextAt(feature, line);
    this.composing = found === undefined ? { client, uri, text: newScenarioText(feature), placements: new ItemPlacements() } : { client, uri, line: found.line, text: found.text, placements: new ItemPlacements() };
    this.walker = undefined;
    this.show();
    this.post({ type: 'closeBand' });
    this.post({ type: 'scenario', text: this.composing.text });
    await this.compose();
  }

  dispose(): void {
    clearTimeout(this.settling);
    this.models.dispose();
    this.panel?.dispose();
  }

  private show(): void {
    if (this.panel !== undefined) {
      this.panel.reveal(undefined, true);
      return;
    }
    const panel = vscode.window.createWebviewPanel('semanticCucumber.composer', vscode.l10n.t('Compose'), { viewColumn: this.column(), preserveFocus: true }, {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [codiconsRoot(this.extensionUri)],
    });
    panel.webview.html = composerPage(pageSecurity(panel.webview, this.extensionUri), {
      lead: vscode.l10n.t('Each step becomes a box as you type; a step no definition matches can be filled.'),
      scenario: vscode.l10n.t('Scenario'),
      leftToWrite: vscode.l10n.t('Left to write'),
      newScenario: vscode.l10n.t('New scenario'),
      writeNow: vscode.l10n.t('Write it now'),
      loading: vscode.l10n.t('Drawing the Box…'),
      marks: { done: vscode.l10n.t('Done'), partial: vscode.l10n.t('Left to write: see the list beside'), fill: vscode.l10n.t('To fill: click its box'), migrate: vscode.l10n.t('Plain step: click its box to migrate it') },
    });
    panel.webview.onDidReceiveMessage((message: PageMessage) => void this.receive(message));
    panel.onDidDispose(() => {
      this.panel = undefined;
      this.composing = undefined;
    });
    this.panel = panel;
  }

  private column(): vscode.ViewColumn {
    return composerPlacement(openInSetting(), this.machine.get<number>(SCREEN_WIDTH)) === 'tab' ? vscode.ViewColumn.Active : vscode.ViewColumn.Beside;
  }

  /** The screen the page measured, kept for the next opening; a laptop's moves the composer opened beside into a tab. */
  private async placeFor(screenWidth: number | undefined): Promise<void> {
    if (screenWidth === undefined) return;
    await this.machine.update(SCREEN_WIDTH, screenWidth);
    const panel = this.panel;
    if (panel === undefined || composerPlacement(openInSetting(), screenWidth) !== 'tab' || panel.viewColumn === vscode.ViewColumn.One) return;
    panel.reveal(vscode.ViewColumn.One, false);
  }

  private async receive(message: PageMessage): Promise<void> {
    const composing = this.composing;
    if (composing === undefined) return;
    switch (message.type) {
      case 'ready':
        await this.placeFor(message.screenWidth);
        this.post({ type: 'scenario', text: composing.text });
        await this.compose();
        return;
      case 'edit':
        composing.text = message.text;
        await this.compose();
        return;
      case 'write':
        await this.write(composing);
        return;
      case 'observe':
        if (message.useCase !== undefined) composing.useCase = message.useCase;
        await this.observe(composing);
        return;
      case 'assign':
        composing.placements.assign(message.item, message.line);
        await this.compose();
        return;
      case 'newStep': {
        const added = (message.keyword === 'Given' ? insertGiven : insertThen)(composing.text, message.phrase);
        composing.text = added.text;
        composing.placements.assignToAddedStep(message.item, added.line, message.phrase);
        this.post({ type: 'scenario', text: added.text });
        this.post({ type: 'select', ...added.selection });
        await this.compose();
        return;
      }
      case 'unassign': {
        const added = composing.placements.detach(message.item);
        const without = added === undefined ? undefined : withoutAddedStep(composing.text, added);
        if (added !== undefined && without !== undefined) {
          composing.text = without;
          composing.placements.stepRemoved(added.line);
          this.post({ type: 'scenario', text: without });
        }
        await this.compose();
        return;
      }
      case 'fill':
        await this.startBand(composing, this.view?.steps[message.step]?.fill);
        return;
      case 'present':
        await this.startBand(composing, this.view?.steps[message.step]?.present);
        return;
      case 'command': {
        const command = this.links.commandAt(message.index);
        if (command !== undefined) await runCommand(command);
        return;
      }
      case 'task': {
        const command = this.view?.tasks[message.index]?.command;
        if (command !== undefined && isWizardStart(command)) await this.startBand(composing, command);
        else if (command !== undefined) await runCommand(command);
        return;
      }
      default:
        await this.walkBand(composing, message);
    }
  }

  private scenario(composing: Composing): ComposedScenario {
    return {
      uri: composing.uri.toString(),
      ...(composing.line === undefined ? {} : { line: composing.line }),
      text: composing.text,
      ...composing.placements.asScenario(),
      ...(composing.useCase === undefined ? {} : { useCase: composing.useCase }),
    };
  }

  /** The scenario as the feature holds it, run once observed; its items are those of the new run, dropped nowhere yet. */
  private async observe(composing: Composing): Promise<void> {
    if (composing.line === undefined || this.observing) return;
    this.observing = true;
    this.post({ type: 'observed', html: renderObservedBand({}, observedTexts(), true) });
    this.post({ type: 'runStarted' });
    try {
      const end = await this.observeScenario(composing.uri, composing.line, (event) => this.post({ type: 'runEvent', event }));
      if (end !== undefined) composing.placements.clear();
      this.post({ type: 'runEnded', ...(end ?? { ok: false, details: [] }) });
    } finally {
      this.observing = false;
      await this.compose();
    }
  }

  private async compose(): Promise<void> {
    const composing = this.composing;
    if (composing === undefined || this.panel === undefined) return;
    const view = await composing.client.sendRequest<Requests['semanticCucumber/composer']['result']>('semanticCucumber/composer', this.scenario(composing));
    this.view = view;
    this.links = new ViewLinks();
    this.panel.title = view.title === '' ? vscode.l10n.t('Compose') : view.title;
    const texts = observedTexts();
    // A new scenario is in no feature yet: there is nothing to run.
    const offered = composing.line === undefined ? { ...view, observe: undefined } : view;
    this.post({
      type: 'composed',
      title: view.title,
      html: renderComposerBox(view, this.links, texts),
      observed: renderObservedBand(offered, texts, this.observing),
      useCaseModal: offered.observe === undefined ? '' : renderUseCaseModal(offered.observe, offered.observe.playing, useCaseModalTexts()),
      steps: view.steps,
      tasks: view.tasks,
      write: view.write,
    });
  }

  private async write(composing: Composing): Promise<void> {
    const written = await composing.client.sendRequest<Requests['semanticCucumber/composer/write']['result']>('semanticCucumber/composer/write', this.scenario(composing));
    if (!(await applyWizardResult(composing.client, { edit: written.edit }))) return;
    composing.line = written.scenario.range.start.line;
    await this.compose();
  }

  private async startBand(composing: Composing, command: Command<'semanticCucumber.startWizard'> | undefined): Promise<void> {
    if (command === undefined) return;
    const start = withUseCase(command.arguments[0], composing.useCase);
    const first = await startedWizard(composing.client, start);
    if (first === undefined) return;
    const line = 'composed' in start ? start.composed.step : undefined;
    this.walker = new WizardWalker(
      composing.client,
      first.session,
      (state) => this.post({ type: 'state', state, line }),
      (check) => this.post({ type: 'check', ...check }),
    );
    this.post({ type: 'state', state: first, line });
  }

  private async walkBand(composing: Composing, message: WalkMessage): Promise<void> {
    const end = await this.walker?.receive(message);
    if (end === undefined) return;
    this.walker = undefined;
    this.post({ type: 'closeBand' });
    if (end.kind === 'finished') await this.finished(composing, end.result);
  }

  /** What the assistant wrote is in the feature, the scenario with it when it started from a composed step. */
  private async finished(composing: Composing, result: WizardResult): Promise<void> {
    if (!(await applyWizardResult(composing.client, result, vscode.ViewColumn.One))) return;
    if (result.scenario !== undefined) {
      const feature = (await vscode.workspace.openTextDocument(composing.uri)).getText();
      const found = scenarioTextAt(feature, result.scenario.range.start.line);
      if (found !== undefined) {
        composing.line = found.line;
        composing.text = found.text;
        this.post({ type: 'scenario', text: found.text });
      }
    }
    await this.compose();
    if (result.next !== undefined) await this.startBand(composing, { title: '', command: 'semanticCucumber.startWizard', arguments: [result.next] });
  }

  private post(message: object): void {
    void this.panel?.webview.postMessage(message);
  }
}

function observedTexts(): ObservedTexts {
  return {
    heading: vscode.l10n.t('What the act touched: drop each on a Then'),
    systemToName: vscode.l10n.t('system to name'),
    allPlaced: vscode.l10n.t('Everything the act touched is placed'),
    running: vscode.l10n.t('Running the scenario, observed step by step…'),
    blocking: vscode.l10n.t('Decisions left before writing the step'),
    proposed: vscode.l10n.t('Proposals left to confirm'),
    served: vscode.l10n.t('answered {count} calls of the act'),
    newThen: vscode.l10n.t('Drop an effect here for a new Then'),
    newGiven: vscode.l10n.t('Drop an input here for a new Given'),
    detach: vscode.l10n.t('Detach from this step'),
  };
}

function openInSetting(): string | undefined {
  return vscode.workspace.getConfiguration('semanticCucumber').get<string>('composer.openIn');
}

/** A step composed carries the use case the author chose: its When asks it no more. */
function withUseCase(start: WizardStart, useCase: ChosenUseCase | undefined): WizardStart {
  return useCase === undefined || !('composed' in start) ? start : { ...start, composed: { ...start.composed, useCase } };
}

function useCaseModalTexts(): UseCaseModalTexts {
  return {
    question: vscode.l10n.t('Which use case does this scenario test?'),
    observeUseCase: vscode.l10n.t('Observe the use case “{useCase}”?'),
    observeScenario: vscode.l10n.t('Observe this scenario?'),
    intro: vscode.l10n.t('This migration assistant runs the scenario and listens to everything it touches. In a few clicks, you can then fill the gaps.'),
    note: vscode.l10n.t('A use case is the feature under test, not this scenario: a scenario plays one variant of it.'),
    field: vscode.l10n.t('Use case: pick one of the project or describe a new one'),
    newUseCase: vscode.l10n.t('New use case'),
    more: vscode.l10n.t('{count} more: type to filter'),
    example: vscode.l10n.t('e.g. Place an order'),
    start: vscode.l10n.t('Start the observation'),
    notNow: vscode.l10n.t('Not now'),
    running: vscode.l10n.t('Observing the scenario'),
    startingEnvironment: vscode.l10n.t('Starting the run…'),
    failed: vscode.l10n.t('The observation did not go through'),
    close: vscode.l10n.t('Close'),
  };
}
