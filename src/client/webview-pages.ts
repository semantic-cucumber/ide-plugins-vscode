import { randomBytes } from 'node:crypto';
import * as vscode from 'vscode';

/** What a page needs to load VS Code's icons and only its own script. */
export interface PageSecurity {
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
}

export function codiconsRoot(extensionUri: vscode.Uri): vscode.Uri {
  return vscode.Uri.joinPath(extensionUri, 'dist', 'codicons');
}

export function pageSecurity(webview: vscode.Webview, extensionUri: vscode.Uri): PageSecurity {
  return {
    cspSource: webview.cspSource,
    codiconsHref: webview.asWebviewUri(vscode.Uri.joinPath(codiconsRoot(extensionUri), 'codicon.css')).toString(),
    nonce: randomBytes(16).toString('base64'),
  };
}
