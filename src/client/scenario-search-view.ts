import * as vscode from 'vscode';
import type { Command, Requests, ScenarioQuery } from '@semantic-cucumber/cucumber/lsp-protocol';

import { presentSearch, scenarioSearchPage } from '../views/scenario-search-page';
import { runCommand } from './client-commands';
import type { StepHighlights } from './step-highlights';
import type { LanguageClients } from './language-clients';
import { codiconsRoot, pageSecurity } from './webview-pages';

export const SCENARIO_SEARCH_VIEW = 'semanticCucumber.scenarioSearch';

type PageMessage = { readonly type: 'query'; readonly query: ScenarioQuery } | { readonly type: 'command'; readonly command: Command };

/**
 * The scenario search, in a side bar view: it stays in sight while each scenario opens in the editor. The last query
 * is asked again when a file is saved or a run writes its model.
 */
export class ScenarioSearchView implements vscode.WebviewViewProvider, vscode.Disposable {
  private view: vscode.WebviewView | undefined;
  private lastQuery: ScenarioQuery | undefined;
  private readonly subscriptions: vscode.Disposable[];

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly clients: LanguageClients,
    private readonly highlights: StepHighlights,
  ) {
    const runs = vscode.workspace.createFileSystemWatcher('**/*.model.json');
    const again = () => void this.answer();
    this.subscriptions = [runs, runs.onDidChange(again), runs.onDidCreate(again), vscode.workspace.onDidSaveTextDocument(again), clients.onDidStart(again)];
  }

  dispose(): void {
    this.subscriptions.forEach((subscription) => subscription.dispose());
  }

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    view.webview.options = { enableScripts: true, localResourceRoots: [codiconsRoot(this.extensionUri)] };
    view.webview.html = scenarioSearchPage(pageSecurity(view.webview, this.extensionUri), {
      needsRun: vscode.l10n.t('Needs a run: no run model found.'),
      none: vscode.l10n.t('None here.'),
      removeFilter: vscode.l10n.t('Remove this filter'),
      restart: vscode.l10n.t("Restart the project's server"),
      valueWithNone: vscode.l10n.t('{0}, no scenario'),
      valueWithOne: vscode.l10n.t('{0}, 1 scenario'),
      valueWithMany: vscode.l10n.t('{0}, {1} scenarios'),
    });
    view.webview.onDidReceiveMessage((message: PageMessage) => {
      if (message.type === 'command') {
        void runCommand(message.command);
        return;
      }
      this.lastQuery = message.query;
      this.highlights.clear();
      void this.answer();
    });
    view.onDidDispose(() => (this.view = undefined));
  }

  private async answer(): Promise<void> {
    const client = this.clients.active;
    if (this.view === undefined || this.lastQuery === undefined) return;
    if (client === undefined) {
      const notices = this.clients.unservedNotices();
      if (notices.length > 0) void this.view.webview.postMessage({ type: 'unserved', notices });
      return;
    }
    const search = await client.sendRequest<Requests['semanticCucumber/scenarioSearch']['result']>('semanticCucumber/scenarioSearch', this.lastQuery);
    void this.view.webview.postMessage({ type: 'search', search: presentSearch(search) });
  }
}
