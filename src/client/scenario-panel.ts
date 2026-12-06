import { basename } from 'node:path';
import * as vscode from 'vscode';
import type { Requests } from '@semantic-cucumber/cucumber/lsp-protocol';

import { renderBoxView } from '../views/box-view-html';
import { loadingPage } from '../views/loading-html';
import { scenarioPage } from '../views/scenario-page';
import { renderSequenceView } from '../views/sequence-view-html';
import { ViewLinks } from '../views/view-html';
import { runCommand } from './client-commands';
import type { LanguageClients } from './language-clients';
import type { LatestFileLocator } from './latest-file-locator';
import { codiconsRoot, pageSecurity } from './webview-pages';

/**
 * One scenario's Box and sequence, as the server draws them from the last run, in the editor's theme. Opened over the
 * feature, Esc gives it back.
 */
export class ScenarioPanel implements vscode.Disposable {
  private panel: vscode.WebviewPanel | undefined;
  private links = new ViewLinks();
  private target: string | undefined;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly clients: LanguageClients,
    private readonly reports: LatestFileLocator,
  ) {}

  async show(target: string, view: 'box' | 'sequence'): Promise<void> {
    const client = this.clients.active;
    if (client === undefined) return;
    const panel = this.openPanel();
    panel.webview.html = loadingPage(vscode.l10n.t('Drawing the Box…'));
    panel.reveal(vscode.ViewColumn.Active, false);
    const [box, sequence] = await Promise.all([
      client.sendRequest<Requests['semanticCucumber/box']['result']>('semanticCucumber/box', { target }),
      client.sendRequest<Requests['semanticCucumber/sequence']['result']>('semanticCucumber/sequence', { target }),
    ]);
    if ('unavailable' in box) {
      panel.dispose();
      void vscode.window.showInformationMessage(box.unavailable);
      return;
    }
    this.target = target;
    this.links = new ViewLinks();
    panel.title = `${box.labels.box} — ${box.title}`;
    panel.webview.html = scenarioPage(
      { box: renderBoxView(box, this.links), sequence: renderSequenceView(sequence) },
      {
        ...pageSecurity(panel.webview, this.extensionUri),
        labels: { box: box.labels.box, sequence: box.labels.sequence, close: box.labels.close },
        run: box.run.date,
        ...(box.run.stale === undefined ? {} : { stale: box.run.stale }),
        ...(this.reports.file === undefined ? {} : { fullReport: vscode.l10n.t('Open the full report') }),
      },
    );
    if (view === 'sequence') void panel.webview.postMessage({ view: 'sequence' });
  }

  dispose(): void {
    this.panel?.dispose();
  }

  private openPanel(): vscode.WebviewPanel {
    if (this.panel !== undefined) return this.panel;
    const panel = vscode.window.createWebviewPanel('semanticCucumber.box', 'Box', vscode.ViewColumn.Active, { enableScripts: true, localResourceRoots: [codiconsRoot(this.extensionUri)] });
    panel.onDidDispose(() => (this.panel = undefined));
    panel.webview.onDidReceiveMessage((message: { command?: number; openFullReport?: boolean; close?: boolean }) => {
      const command = message.command === undefined ? undefined : this.links.commandAt(message.command);
      if (command !== undefined) void runCommand(command);
      if (message.openFullReport) void this.openFullReport();
      if (message.close) panel.dispose();
    });
    this.panel = panel;
    return panel;
  }

  private async openFullReport(): Promise<void> {
    const report = this.reports.file;
    const [feature, line] = (this.target ?? '').split(/:(?=\d+$)/);
    if (report === undefined || feature === undefined) return;
    const scenario = encodeURIComponent(`${basename(feature)}:${line ?? ''}`);
    await vscode.env.openExternal(report.uri.with({ fragment: `tab=explorer&explore=scenario&scenario=${scenario}&view=box` }));
  }
}

