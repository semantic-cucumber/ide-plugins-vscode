import * as vscode from 'vscode';
import type { Requests } from '@semantic-cucumber/cucumber/lsp-protocol';

import type { LanguageClients } from './language-clients';

type Summary = Requests['semanticCucumber/featureSummary']['result'];

/** How many steps of the feature in the editor are semantic, as the server counts them. */
export class FeatureSummaryStatus implements vscode.Disposable {
  private readonly item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  private readonly disposables: vscode.Disposable[];
  private pending: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly clients: LanguageClients) {
    this.disposables = [
      this.item,
      vscode.window.onDidChangeActiveTextEditor(() => this.refreshSoon()),
      vscode.workspace.onDidChangeTextDocument((event) => event.document === vscode.window.activeTextEditor?.document && this.refreshSoon()),
      vscode.workspace.onDidChangeConfiguration((event) => event.affectsConfiguration('semanticCucumber') && this.refreshSoon()),
      clients.onDidStart(() => this.refreshSoon()),
    ];
  }

  dispose(): void {
    clearTimeout(this.pending);
    this.disposables.forEach((disposable) => disposable.dispose());
  }

  private refreshSoon(): void {
    clearTimeout(this.pending);
    this.pending = setTimeout(() => void this.refresh(), 300);
  }

  private async refresh(): Promise<void> {
    const document = vscode.window.activeTextEditor?.document;
    const client = document === undefined || !document.uri.path.endsWith('.feature') ? undefined : this.clients.for(document.uri);
    const summary = client === undefined ? null : await client.sendRequest<Summary>('semanticCucumber/featureSummary', { uri: document!.uri.toString() }).catch(() => null);
    if (summary === null) {
      this.item.hide();
      return;
    }
    this.item.text = `$(symbol-event) ${summary.text}`;
    this.item.tooltip = summary.tooltip;
    this.item.show();
  }
}
