import * as vscode from 'vscode';
import type { LanguageClient } from 'vscode-languageclient/node';
import type { WizardResult, WizardStart, WizardState } from '@semantic-cucumber/cucumber/lsp-protocol';

import { wizardPage } from '../views/wizard-page';
import type { LanguageClients } from './language-clients';
import { codiconsRoot, pageSecurity } from './webview-pages';
import { applyWizardResult, startedWizard, WizardWalker, type WalkMessage } from './wizard-walker';

/**
 * An assistant in a page beside the editor, one question at a time: the server walks it, the page draws it. Finishing
 * applies what the server wrote, opens where the cursor goes, then the assistant that follows, if any.
 */
export class WizardPanels {
  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly clients: LanguageClients,
  ) {}

  /** Resolves with what finishing did, or nothing when the author cancels or closes the page. */
  async start(start: WizardStart): Promise<WizardResult | undefined> {
    const client = this.clients.for('at' in start ? start.at.uri : start.composed.uri);
    const first = client === undefined ? undefined : await startedWizard(client, start);
    if (client === undefined || first === undefined) return undefined;
    const result = await this.walk(client, first);
    if (result === undefined || !(await applyWizardResult(client, result))) return undefined;
    if (result.next !== undefined) void this.start(result.next);
    return result;
  }

  private walk(client: LanguageClient, first: WizardState): Promise<WizardResult | undefined> {
    const panel = vscode.window.createWebviewPanel('semanticCucumber.wizard', first.title, { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false }, {
      enableScripts: true,
      retainContextWhenHidden: true,
      localResourceRoots: [codiconsRoot(this.extensionUri)],
    });
    panel.webview.html = wizardPage(pageSecurity(panel.webview, this.extensionUri));
    const walker = new WizardWalker(
      client,
      first.session,
      (state) => void panel.webview.postMessage({ type: 'state', state }),
      (check) => void panel.webview.postMessage({ type: 'check', ...check }),
    );
    let finished: WizardResult | undefined;
    return new Promise((resolve) => {
      panel.webview.onDidReceiveMessage(async (message: WalkMessage | { readonly type: 'ready' }) => {
        if (message.type === 'ready') {
          void panel.webview.postMessage({ type: 'state', state: first });
          return;
        }
        const end = await walker.receive(message);
        if (end === undefined) return;
        if (end.kind === 'finished') finished = end.result;
        panel.dispose();
      });
      panel.onDidDispose(() => resolve(finished));
    });
  }
}
