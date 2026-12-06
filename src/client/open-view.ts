import * as vscode from 'vscode';
import type { ViewTarget } from '@semantic-cucumber/cucumber/lsp-protocol';

import type { ActorPanel } from './actor-panel';
import type { ScenarioPanel } from './scenario-panel';
import { SCENARIO_SEARCH_VIEW } from './scenario-search-view';
import type { SettingsPanel } from './settings-panel';

export interface Views {
  readonly scenario: ScenarioPanel;
  readonly actors: ActorPanel;
  readonly settings: SettingsPanel;
  /** A scenario of a feature (`file:line`), or a new one (`file`), opened in the composer. */
  readonly compose: (target: string) => Thenable<unknown>;
}

/** `semanticCucumber.openView`: the view of this kind, filled from the request of the same name (096 · §6.4). */
export function openView({ kind, target }: ViewTarget, views: Views): Thenable<unknown> {
  switch (kind) {
    case 'box':
    case 'sequence':
      return views.scenario.show(target ?? '', kind);
    case 'actors':
      return views.actors.show(target ?? 'all');
    case 'scenarioSearch':
      return vscode.commands.executeCommand(`${SCENARIO_SEARCH_VIEW}.focus`);
    case 'settings':
      views.settings.show();
      return Promise.resolve();
    case 'composer':
      return views.compose(target ?? '');
  }
}
