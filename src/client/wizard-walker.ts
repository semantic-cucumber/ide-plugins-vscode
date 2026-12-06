import * as vscode from 'vscode';
import type { WorkspaceEdit } from 'vscode-languageclient';
import type { LanguageClient } from 'vscode-languageclient/node';
import type { Requests, WizardFile, WizardMove, WizardResult, WizardStart, WizardState } from '@semantic-cucumber/cucumber/lsp-protocol';

import { reveal } from './client-commands';
import { showFileToBeWritten } from './file-previews';
import { savingOf } from './written-files';

export type WalkMessage =
  | { readonly type: 'cancel' | 'finish' | 'back' }
  | { readonly type: 'answer'; readonly step: string; readonly value: string }
  | { readonly type: 'goto'; readonly index: number }
  | { readonly type: 'check'; readonly step: string; readonly value: string; readonly preview?: true }
  | { readonly type: 'showFile'; readonly file: WizardFile; readonly title: string };

export type WalkEnd = { readonly kind: 'finished'; readonly result: WizardResult } | { readonly kind: 'cancelled' };

/** Opens an assistant on the server; a refusal is said to the author. */
export async function startedWizard(client: LanguageClient, start: WizardStart): Promise<WizardState | undefined> {
  try {
    return await client.sendRequest<Requests['semanticCucumber/wizard/start']['result']>('semanticCucumber/wizard/start', start);
  } catch (error) {
    void vscode.window.showWarningMessage(error instanceof Error ? error.message : String(error));
    return undefined;
  }
}

/** One assistant's session on the server, moved by what its page posts; the page draws each state it is shown. */
export class WizardWalker {
  constructor(
    private readonly client: LanguageClient,
    private readonly session: string,
    private readonly show: (state: WizardState) => void,
    private readonly checked: (check: { step: string; ok: boolean; message?: string; preview?: WizardState['preview'] }) => void,
  ) {}

  /** What the message ends, if it ends the walk. */
  async receive(message: WalkMessage): Promise<WalkEnd | undefined> {
    switch (message.type) {
      case 'answer':
        return this.move({ kind: 'answer', step: message.step, value: message.value });
      case 'back':
        return this.move({ kind: 'back' });
      case 'goto':
        return this.move({ kind: 'goto', index: message.index });
      case 'check':
        await this.check(message);
        return undefined;
      case 'showFile':
        await showFileToBeWritten(message.file, message.title);
        return undefined;
      case 'finish':
        return { kind: 'finished', result: await this.client.sendRequest<WizardResult>('semanticCucumber/wizard/finish', { session: this.session }) };
      case 'cancel':
        return { kind: 'cancelled' };
    }
  }

  /** The page waits for the answer to each check it asks: a check the server could not make is said refused, with why. */
  private async check(message: Extract<WalkMessage, { type: 'check' }>): Promise<void> {
    try {
      const checked = await this.client.sendRequest<Requests['semanticCucumber/wizard/check']['result']>('semanticCucumber/wizard/check', { session: this.session, step: message.step, value: message.value, ...(message.preview ? { preview: true } : {}) });
      this.checked({ step: message.step, ...checked });
    } catch (error) {
      this.checked({ step: message.step, ok: false, message: error instanceof Error ? error.message : String(error) });
    }
  }

  private async move(move: WizardMove): Promise<undefined> {
    this.show(await this.client.sendRequest<WizardState>('semanticCucumber/wizard/move', { session: this.session, move }));
    return undefined;
  }
}

/** Writes what an assistant finished with, saves it, then opens where the cursor goes. */
export async function applyWizardResult(client: LanguageClient, result: WizardResult, viewColumn?: vscode.ViewColumn): Promise<boolean> {
  const edit = await client.protocol2CodeConverter.asWorkspaceEdit(result.edit as WorkspaceEdit);
  const unsavedBefore = new Set(vscode.workspace.textDocuments.filter((document) => document.isDirty).map((document) => document.uri.toString()));
  if (!(await vscode.workspace.applyEdit(edit))) {
    void vscode.window.showErrorMessage(vscode.l10n.t('The assistant could not write its changes: a file changed meanwhile.'));
    return false;
  }
  await saveWritten(edit, unsavedBefore);
  if (result.reveal !== undefined) await reveal({ location: result.reveal }, viewColumn);
  return true;
}

async function saveWritten(edit: vscode.WorkspaceEdit, unsavedBefore: ReadonlySet<string>): Promise<void> {
  const { save, leftUnsaved } = savingOf(edit.entries().map(([uri]) => uri.toString()), unsavedBefore);
  for (const file of save) await (await vscode.workspace.openTextDocument(vscode.Uri.parse(file))).save();
  for (const file of leftUnsaved) {
    void vscode.window.showInformationMessage(vscode.l10n.t('{0} holds changes of yours not saved yet: save it to keep the definition the assistant wrote.', vscode.workspace.asRelativePath(vscode.Uri.parse(file))));
  }
}
