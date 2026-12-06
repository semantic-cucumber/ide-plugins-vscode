import { execFile } from 'node:child_process';
import * as vscode from 'vscode';
import type { Requests, SettingsView } from '@semantic-cucumber/cucumber/lsp-protocol';

import { settingsPage } from '../views/settings-page';
import { presetValues, settingsState, type ClientSetting, type SettingsTarget } from '../views/settings-state';
import type { LanguageClients } from './language-clients';
import type { LatestFileLocator } from './latest-file-locator';
import { REPORT_FILES } from './report-files';
import { codiconsRoot, pageSecurity } from './webview-pages';

export const SHOW_SETTINGS_COMMAND = 'semanticCucumber.showSettings';

type PageMessage =
  | { readonly type: 'ready' }
  | { readonly type: 'target'; readonly target: SettingsTarget }
  | { readonly type: 'toggle'; readonly key: string; readonly shown: boolean }
  | { readonly type: 'preset'; readonly preset: string }
  | { readonly type: 'project'; readonly key: string; readonly value: string | undefined };

/**
 * The settings in a page of their own: the server says which display settings there are, VS Code's settings stay the
 * only record of their values — the page reads and writes them, it keeps nothing.
 */
export class SettingsPanel implements vscode.Disposable {
  private panel: vscode.WebviewPanel | undefined;
  private view: SettingsView | undefined;
  private target: SettingsTarget = vscode.workspace.workspaceFolders === undefined ? 'user' : 'workspace';
  private readonly subscriptions: vscode.Disposable[];

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly clients: LanguageClients,
    private readonly reports: LatestFileLocator,
  ) {
    const redraw = () => void this.post();
    this.subscriptions = [vscode.workspace.onDidChangeConfiguration((event) => event.affectsConfiguration('semanticCucumber') && redraw()), reports.onDidChange(redraw)];
  }

  dispose(): void {
    this.subscriptions.forEach((subscription) => subscription.dispose());
    this.panel?.dispose();
  }

  show(): void {
    if (this.panel !== undefined) {
      this.panel.reveal();
      return;
    }
    this.panel = vscode.window.createWebviewPanel('semanticCucumber.settings', vscode.l10n.t('Semantic Cucumber settings'), vscode.ViewColumn.Active, {
      enableScripts: true,
      localResourceRoots: [codiconsRoot(this.extensionUri)],
    });
    this.panel.webview.html = settingsPage(pageSecurity(this.panel.webview, this.extensionUri), {
      title: vscode.l10n.t('Semantic Cucumber settings'),
      lead: vscode.l10n.t('What the extension shows, and how it runs the project. Every change applies at once.'),
      saveFor: vscode.l10n.t('Save for'),
      workspace: vscode.l10n.t('This workspace'),
      workspaceTitle: vscode.l10n.t('In .vscode/settings.json: shared with the project'),
      noWorkspace: vscode.l10n.t('No workspace is open'),
      user: vscode.l10n.t('Me'),
      userTitle: vscode.l10n.t('In your user settings: every workspace'),
      density: vscode.l10n.t('Density'),
      custom: vscode.l10n.t('Custom: your own choice below.'),
      project: vscode.l10n.t('Project'),
      reset: vscode.l10n.t('Reset'),
      backTo: vscode.l10n.t('Back to'),
    });
    this.panel.webview.onDidReceiveMessage((message: PageMessage) => void this.receive(message));
    this.panel.onDidDispose(() => (this.panel = undefined));
  }

  private async receive(message: PageMessage): Promise<void> {
    const configuration = vscode.workspace.getConfiguration('semanticCucumber');
    const target = this.target === 'workspace' ? vscode.ConfigurationTarget.Workspace : vscode.ConfigurationTarget.Global;
    switch (message.type) {
      case 'ready':
        break;
      case 'target':
        this.target = message.target;
        break;
      case 'toggle':
        // On is the default: written as nothing, so settings.json only holds what was turned off.
        await configuration.update(message.key, message.shown ? undefined : false, target);
        return;
      case 'preset':
        for (const [key, value] of Object.entries(presetValues(await this.settingsView(), message.preset))) await configuration.update(key, value, target);
        return;
      case 'project':
        await configuration.update(message.key, message.value, target);
        return;
    }
    await this.post();
  }

  private async settingsView(): Promise<SettingsView> {
    this.view ??= await this.clients.active?.sendRequest<Requests['semanticCucumber/settings']['result']>('semanticCucumber/settings', {});
    return this.view ?? { sections: [], presets: [] };
  }

  private async post(): Promise<void> {
    if (this.panel === undefined) return;
    const view = await this.settingsView();
    const configuration = vscode.workspace.getConfiguration('semanticCucumber');
    const shown = Object.fromEntries(view.sections.flatMap((section) => section.settings.map((setting) => [setting.key, configuration.get<boolean>(setting.key, true)])));
    const state = settingsState(view, shown, await this.clientSettings(configuration), this.target, vscode.workspace.workspaceFolders !== undefined);
    void this.panel.webview.postMessage({ type: 'state', state });
  }

  private async clientSettings(configuration: vscode.WorkspaceConfiguration): Promise<ClientSetting[]> {
    const node = configuration.get<string>('node', 'node');
    const report = this.reports.file;
    const when = (date: Date) => date.toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
    return [
      {
        key: 'report',
        title: vscode.l10n.t('Report'),
        description: vscode.l10n.t('Glob of the execution report the Box\'s "Open the full report" link opens; the most recent match is used.'),
        value: configuration.get<string>('report', REPORT_FILES),
        defaultValue: REPORT_FILES,
        detected: report === undefined ? vscode.l10n.t('No report found') : vscode.l10n.t('newest {0} — {1}', when(report.modified), vscode.workspace.asRelativePath(report.uri)),
      },
      {
        key: 'node',
        title: vscode.l10n.t('Node'),
        description: vscode.l10n.t("The Node.js executable that runs the language server and `semantic-cucumber run` (a project's native modules may need a given version)."),
        value: node,
        defaultValue: 'node',
        detected: await nodeVersion(node),
      },
    ];
  }
}

function nodeVersion(node: string): Promise<string> {
  return new Promise((resolve) => {
    execFile(node, ['--version'], { timeout: 5000 }, (error, stdout) => resolve(error === null ? `Node ${stdout.trim()}` : vscode.l10n.t('Not found: {0}', node)));
  });
}
