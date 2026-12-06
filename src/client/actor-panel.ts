import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';
import type { Requests } from '@semantic-cucumber/cucumber/lsp-protocol';

import { actorPage } from '../views/actor-page';
import { renderActorView } from '../views/actor-view-html';
import { loadingPage } from '../views/loading-html';
import { ViewLinks } from '../views/view-html';
import { runCommand } from './client-commands';
import type { LanguageClients } from './language-clients';

/** The actor view: one actor, or every actor of the project (target `all`), as the server lists them. */
export class ActorPanel implements vscode.Disposable {
  private panel: vscode.WebviewPanel | undefined;
  private links = new ViewLinks();

  constructor(private readonly clients: LanguageClients) {}

  async show(target: string): Promise<void> {
    const client = this.clients.active;
    if (client === undefined) return;
    const panel = this.openPanel();
    panel.webview.html = loadingPage(vscode.l10n.t('Listing the actors…'));
    panel.reveal(vscode.ViewColumn.Beside, true);
    const view = await client.sendRequest<Requests['semanticCucumber/actorView']['result']>('semanticCucumber/actorView', { target });
    this.links = new ViewLinks();
    const body = renderActorView(view, this.links);
    panel.title = 'unavailable' in view ? vscode.l10n.t('Actor view') : view.title;
    panel.webview.html = actorPage(body, randomBytes(16).toString('base64'));
  }

  dispose(): void {
    this.panel?.dispose();
  }

  private openPanel(): vscode.WebviewPanel {
    if (this.panel !== undefined) return this.panel;
    const panel = vscode.window.createWebviewPanel('semanticCucumber.actorView', 'Actor view', vscode.ViewColumn.Beside, { enableScripts: true });
    panel.onDidDispose(() => (this.panel = undefined));
    panel.webview.onDidReceiveMessage((message: { command?: number }) => {
      const command = message.command === undefined ? undefined : this.links.commandAt(message.command);
      if (command !== undefined) void runCommand(command);
    });
    this.panel = panel;
    return panel;
  }
}
