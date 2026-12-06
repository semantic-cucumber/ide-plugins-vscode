import { existsSync } from 'node:fs';
import { basename, join, sep } from 'node:path';

import * as vscode from 'vscode';
import { CloseAction, LanguageClient, type LanguageClientOptions } from 'vscode-languageclient/node';

import { DEFAULT_NODE, launchFailure, nodeFound, restartedOnceServed, PROJECT_FILE, projectRootOf, projectRoots, protocolRefusal, servedLine, serverCommand, serverScript, unservedNotice, type UnservedCause } from './server-launch';

const SERVED_FILES = '**/*.{feature,ts,tsx,mts,cts,js,mjs,cjs}';

/** One language server per project of the workspace, each the lib that project installed (096 · §6.1). */
export class LanguageClients implements vscode.Disposable {
  private readonly clients = new Map<string, LanguageClient>();
  private causes: UnservedCause[] = [];
  private readonly started = new vscode.EventEmitter<void>();
  readonly onDidStart = this.started.event;

  constructor(private readonly log: vscode.LogOutputChannel) {}

  async start(): Promise<void> {
    const files = await vscode.workspace.findFiles(`**/${PROJECT_FILE}`, '**/node_modules/**');
    const roots = projectRoots(files.map((file) => file.fsPath));
    this.causes = [];
    if (roots.length === 0) this.unserved({ kind: 'noProjectFile' });
    for (const root of roots) await this.startFor(root);
    this.started.fire();
  }

  /** Why each project of the workspace is not served, with what to do; none once one is. */
  unservedNotices(): string[] {
    return this.clients.size > 0 ? [] : this.causes.map((cause) => unservedNotice(cause, vscode.l10n));
  }

  /** The client of the project holding a document, once its server answered. */
  for(uri: vscode.Uri | string): LanguageClient | undefined {
    const path = typeof uri === 'string' ? vscode.Uri.parse(uri).fsPath : uri.fsPath;
    const root = projectRootOf(path, [...this.clients.keys()]);
    return root === undefined ? undefined : this.clients.get(root);
  }

  /** Each project served, with its client. */
  projects(): { readonly root: string; readonly client: LanguageClient }[] {
    return [...this.clients].map(([root, client]) => ({ root, client }));
  }

  /** A file named from the project of the document in the editor, as the server names them in its views. */
  fileOfProject(relative: string): vscode.Uri | undefined {
    const document = vscode.window.activeTextEditor?.document;
    const root = (document === undefined ? undefined : projectRootOf(document.uri.fsPath, [...this.clients.keys()])) ?? this.clients.keys().next().value;
    return root === undefined ? undefined : vscode.Uri.file(join(root, relative));
  }

  /** The client of the document in the editor, or any: a view opened from a lens or the palette. */
  get active(): LanguageClient | undefined {
    const document = vscode.window.activeTextEditor?.document;
    return (document === undefined ? undefined : this.for(document.uri)) ?? this.clients.values().next().value;
  }

  async restart(): Promise<void> {
    await this.stop();
    await this.start();
  }

  dispose(): void {
    void this.stop();
    this.started.dispose();
  }

  private async stop(): Promise<void> {
    const stopping = [...this.clients.values()].map((client) => client.stop().catch(() => undefined));
    this.clients.clear();
    await Promise.all(stopping);
  }

  private unserved(cause: UnservedCause): void {
    this.causes.push(cause);
    this.log.warn(unservedNotice(cause, vscode.l10n));
  }

  private async startFor(root: string): Promise<void> {
    const node = vscode.workspace.getConfiguration('semanticCucumber').get<string>('node', DEFAULT_NODE);
    const script = serverScript(root, existsSync);
    if (script === undefined) {
      this.unserved({ kind: 'noLibrary', project: root });
      return;
    }
    const command = serverCommand(script, root, node);
    let served = false;
    const options: LanguageClientOptions = {
      documentSelector: [{ scheme: 'file', pattern: `${root.split(sep).join('/')}/${SERVED_FILES}` }],
      workspaceFolder: { uri: vscode.Uri.file(root), name: basename(root), index: 0 },
      synchronize: { configurationSection: 'semanticCucumber' },
      outputChannel: this.log,
      markdown: { isTrusted: true },
      errorHandler: restartedOnceServed(() => client.createDefaultErrorHandler(), () => served, CloseAction.DoNotRestart),
    };
    const client = new LanguageClient('semanticCucumber', `Semantic Cucumber · ${basename(root)}`, { command: command.command, args: [...command.args], options: command.options }, options);
    const failure = await launchFailure(client, root, node, () => nodeFound(node, process.env, process.platform, existsSync, root));
    if (failure !== undefined) {
      this.log.error(`${root}: the language server did not start: ${String(failure.error)}`);
      this.unserved(failure.cause);
      return;
    }
    const refusal = client.initializeResult === undefined ? undefined : protocolRefusal(client.initializeResult);
    if (refusal !== undefined) {
      void vscode.window.showErrorMessage(refusal);
      this.unserved({ kind: 'refused', project: root, reason: refusal });
      await client.stop();
      return;
    }
    served = true;
    this.clients.set(root, client);
    this.log.info(servedLine(root, script));
  }
}
