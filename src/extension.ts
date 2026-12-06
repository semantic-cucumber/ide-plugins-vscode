import * as vscode from 'vscode';
import type { ViewTarget, WizardStart } from '@semantic-cucumber/cucumber/lsp-protocol';

import { ActorPanel } from './client/actor-panel';
import { registerClientCommands } from './client/client-commands';
import { StepHighlights } from './client/step-highlights';
import { COMPOSE_SCENARIO_COMMAND, ComposerPanel, NEW_SCENARIO_COMMAND } from './client/composer-panel';
import { FeatureSummaryStatus } from './client/feature-summary-status';
import { LanguageClients } from './client/language-clients';
import { LatestFileLocator } from './client/latest-file-locator';
import { REPORT_FILES } from './client/report-files';
import { openView } from './client/open-view';
import { ScenarioPanel } from './client/scenario-panel';
import { ScenarioTests, stopKeptEnvironment } from './client/scenario-tests';
import { SCENARIO_SEARCH_VIEW, ScenarioSearchView } from './client/scenario-search-view';
import { SettingsPanel, SHOW_SETTINGS_COMMAND } from './client/settings-panel';
import { WizardPanels } from './client/wizard-panel';
import { registerFilePreviews } from './client/file-previews';
import { EnvironmentChip } from './client/environment-chip';
import { KeptEnvironmentStatus } from './client/kept-environment-status';

export function activate(context: vscode.ExtensionContext): void {
  const log = vscode.window.createOutputChannel('Semantic Cucumber', { log: true });
  registerFilePreviews(context);
  const clients = new LanguageClients(log);
  const reports = new LatestFileLocator('report', REPORT_FILES);
  const scenarioPanel = new ScenarioPanel(context.extensionUri, clients, reports);
  const actorPanel = new ActorPanel(clients);
  const settingsPanel = new SettingsPanel(context.extensionUri, clients, reports);
  const wizards = new WizardPanels(context.extensionUri, clients);
  const keptEnvironment = new KeptEnvironmentStatus(context.globalState);
  const environmentChip = new EnvironmentChip();
  const scenarioTests = new ScenarioTests(clients, keptEnvironment, environmentChip);
  const composer = new ComposerPanel(context.extensionUri, clients, (uri, line, follow) => scenarioTests.observeScenarioAt(uri, line, follow), context.globalState);
  const stepHighlights = new StepHighlights();
  const scenarioSearch = new ScenarioSearchView(context.extensionUri, clients, stepHighlights);
  const views = {
    scenario: scenarioPanel,
    actors: actorPanel,
    settings: settingsPanel,
    compose: (target: string) => {
      const [, relative = target, line] = /^(.*?)(?::(\d+))?$/.exec(target) ?? [];
      const uri = clients.fileOfProject(relative);
      return uri === undefined ? Promise.resolve() : composer.open(uri, line === undefined ? undefined : Number(line) - 1);
    },
  };

  context.subscriptions.push(
    log,
    clients,
    stepHighlights,
    ...registerClientCommands(stepHighlights),
    vscode.commands.registerCommand('semanticCucumber.openView', (target: ViewTarget) => openView(target, views)),
    vscode.commands.registerCommand('semanticCucumber.startWizard', (start: WizardStart) => wizards.start(start)),
    new FeatureSummaryStatus(clients),
    reports,
    scenarioPanel,
    actorPanel,
    settingsPanel,
    composer,
    scenarioTests,
    scenarioSearch,
    vscode.commands.registerCommand(SHOW_SETTINGS_COMMAND, () => settingsPanel.show()),
    vscode.window.registerWebviewViewProvider(SCENARIO_SEARCH_VIEW, scenarioSearch),
    vscode.commands.registerCommand('semanticCucumber.searchScenarios', () => vscode.commands.executeCommand(`${SCENARIO_SEARCH_VIEW}.focus`)),
    vscode.commands.registerCommand(COMPOSE_SCENARIO_COMMAND, (uri?: vscode.Uri, line?: number) => {
      const editor = vscode.window.activeTextEditor;
      const target = uri ?? editor?.document.uri;
      return target === undefined ? undefined : composer.open(target, line ?? editor?.selection.active.line ?? 0);
    }),
    vscode.commands.registerCommand(NEW_SCENARIO_COMMAND, (uri?: vscode.Uri) => {
      const target = uri ?? vscode.window.activeTextEditor?.document.uri;
      return target === undefined ? undefined : composer.open(target);
    }),
    // From the palette, with no target: every actor.
    vscode.commands.registerCommand('semanticCucumber.showActorView', () => actorPanel.show('all')),
    vscode.commands.registerCommand('semanticCucumber.refresh', () => clients.restart()),
    vscode.commands.registerCommand('semanticCucumber.runScenarios', ({ targets }: { targets: readonly string[] }) => scenarioTests.runScenarios(targets)),
    keptEnvironment,
    environmentChip,
    vscode.commands.registerCommand('semanticCucumber.stopEnvironment', () => stopKeptEnvironment().finally(() => keptEnvironment.refresh())),
  );

  void clients.start();
}

export function deactivate(): void {}
