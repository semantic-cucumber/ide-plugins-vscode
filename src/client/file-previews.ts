import * as vscode from 'vscode';
import type { WizardFile } from '@semantic-cucumber/cucumber/lsp-protocol';

const SCHEME = 'semantic-cucumber-preview';

/**
 * The text an assistant will write, shown in VS Code's diff editor beside the file as it stands: nothing is written
 * before the author finishes, so the right side is a document of its own.
 */
class FilePreviews implements vscode.TextDocumentContentProvider {
  private readonly texts = new Map<string, string>();
  private readonly changed = new vscode.EventEmitter<vscode.Uri>();
  readonly onDidChange = this.changed.event;

  provideTextDocumentContent(uri: vscode.Uri): string {
    return this.texts.get(uri.toString()) ?? '';
  }

  async show(file: WizardFile, title: string): Promise<void> {
    const written = this.held(`/written/${file.path}`, file.after);
    const current = file.created ? this.held(`/none/${file.path}`, '') : vscode.Uri.parse(file.uri);
    await vscode.commands.executeCommand('vscode.diff', current, written, title, { viewColumn: vscode.ViewColumn.Beside, preview: true, preserveFocus: true });
  }

  // A document already open keeps its first text unless told it changed: the assistant may be walked again since.
  private held(path: string, text: string): vscode.Uri {
    const uri = vscode.Uri.from({ scheme: SCHEME, path });
    this.texts.set(uri.toString(), text);
    this.changed.fire(uri);
    return uri;
  }
}

let previews: FilePreviews | undefined;

export function registerFilePreviews(context: vscode.ExtensionContext): void {
  previews = new FilePreviews();
  context.subscriptions.push(vscode.workspace.registerTextDocumentContentProvider(SCHEME, previews));
}

export function showFileToBeWritten(file: WizardFile, title: string): Promise<void> {
  return previews?.show(file, title) ?? Promise.resolve();
}
