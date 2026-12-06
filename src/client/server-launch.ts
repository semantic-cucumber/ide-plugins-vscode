import { dirname, join, parse, posix, sep, win32 } from 'node:path';

import { PROTOCOL_VERSION } from '@semantic-cucumber/cucumber/lsp-protocol';
import type { CloseAction, ErrorHandler } from 'vscode-languageclient';

export const PROJECT_FILE = 'semantic-cucumber.json';

export function projectRoots(projectFiles: readonly string[]): string[] {
  return [...new Set(projectFiles.map((file) => dirname(file)))].sort();
}

/** Why a project, or the workspace, is not served: each says what to do about it. */
export type UnservedCause =
  | { readonly kind: 'noProjectFile' }
  | { readonly kind: 'noLibrary'; readonly project: string }
  | { readonly kind: 'nodeNotFound'; readonly project: string; readonly node: string }
  | { readonly kind: 'notStarted'; readonly project: string; readonly node: string }
  | { readonly kind: 'refused'; readonly project: string; readonly reason: string };

/** The translation of the editor, `vscode.l10n` in the extension. */
export interface Localization {
  t(message: string, ...values: string[]): string;
}

export function unservedNotice(cause: UnservedCause, l10n: Localization): string {
  switch (cause.kind) {
    case 'noProjectFile':
      return l10n.t('No semantic-cucumber.json in this workspace: run semantic-cucumber init in the project, then restart the server.');
    case 'noLibrary':
      return l10n.t('{0}: @semantic-cucumber/cucumber is not installed. Run npm install in the project, then restart the server.', cause.project);
    case 'nodeNotFound':
      return cause.node === DEFAULT_NODE
        ? l10n.t('{0}: Node.js was not found on the PATH of VS Code. Install Node.js 22 or later, or give its path in the setting semanticCucumber.node, then restart the server.', cause.project)
        : l10n.t('{0}: Node.js "{1}" was not found. Correct the setting semanticCucumber.node, then restart the server.', cause.project, cause.node);
    case 'notStarted':
      return l10n.t('{0}: the language server did not start with the Node.js "{1}". Its error is in the Semantic Cucumber output: often a Node.js older than 22, which the setting semanticCucumber.node replaces, or an npm install left unfinished. Then restart the server.', cause.project, cause.node);
    case 'refused':
      return `${cause.project}: ${cause.reason}`;
  }
}

export function projectRootOf(file: string, roots: readonly string[]): string | undefined {
  return roots
    .filter((root) => file.startsWith(root.endsWith(sep) ? root : `${root}${sep}`))
    .sort((left, right) => right.length - left.length)[0];
}

export interface ServerCommand {
  readonly command: string;
  readonly args: readonly string[];
  readonly options: { readonly cwd: string };
}

const SERVER_SCRIPT = join('node_modules', '@semantic-cucumber', 'cucumber', 'bin', 'semantic-cucumber.js');

/** The lib the project resolves, up the folders as Node looks: a workspace of several packages installs it at its root. */
export function serverScript(root: string, exists: (path: string) => boolean): string | undefined {
  for (let folder = root; ; folder = dirname(folder)) {
    const script = join(folder, SERVER_SCRIPT);
    if (exists(script)) return script;
    if (folder === parse(folder).root) return undefined;
  }
}

export function servedLine(root: string, script: string): string {
  return `${root}: served by ${dirname(dirname(script))}`;
}

export const DEFAULT_NODE = 'node';

/**
 * Whether the Node.js the settings name exists, as the launch of the server finds it: a path from the project the
 * server starts in, a bare name in a folder of the PATH.
 */
export function nodeFound(node: string, environment: { readonly PATH?: string; readonly PATHEXT?: string }, platform: NodeJS.Platform, exists: (path: string) => boolean, project: string): boolean {
  const onWindows = platform === 'win32';
  const paths = onWindows ? win32 : posix;
  const names = onWindows ? [node, ...(environment.PATHEXT ?? '.EXE').split(';').filter(Boolean).map((extension) => `${node}${extension}`)] : [node];
  if (node.includes(paths.sep) || node.includes('/')) return names.some((name) => exists(paths.resolve(project, name)));
  const folders = (environment.PATH ?? '').split(paths.delimiter).filter(Boolean);
  return folders.some((folder) => names.some((name) => exists(paths.join(folder, name))));
}

/** A client of the language server, as its launch needs it. */
export interface LaunchedClient {
  start(): Promise<void>;
  isRunning(): boolean;
  dispose(): Promise<void>;
}

/**
 * Why the server of a project did not start, if it did not. The lookup of Node.js only names the cause once the launch
 * failed: it cannot follow every PATH the launch follows (a relative folder, read from the project; a quoted one on
 * Windows), and refusing before trying would turn its misses into projects never served. A client that did not start is
 * let go: its own error handler would restart a server outside the clients the extension stops.
 */
export async function launchFailure(client: LaunchedClient, project: string, node: string, nodeIsFound: () => boolean): Promise<{ readonly cause: UnservedCause; readonly error: unknown } | undefined> {
  try {
    await client.start();
    // A server that stops during the launch, not restarted, leaves start() resolved.
    if (client.isRunning()) return undefined;
    throw new Error('The language server stopped during its launch.');
  } catch (error) {
    await client.dispose().catch(() => undefined);
    return { cause: nodeIsFound() ? { kind: 'notStarted', project, node } : { kind: 'nodeNotFound', project, node }, error };
  }
}

/**
 * What the client does when its server stops: nothing before its launch succeeded, the failure being said by the launch,
 * as the client does by default afterwards. The default handler restarts a server that closes during the launch,
 * before the launch can fail and let the client go, outside the clients the extension stops.
 */
export function restartedOnceServed(defaultHandler: () => ErrorHandler, served: () => boolean, doNotRestart: CloseAction): ErrorHandler {
  let standing: ErrorHandler | undefined;
  const handler = () => (standing ??= defaultHandler());
  return {
    error: (error, message, count) => handler().error(error, message, count),
    closed: () => (served() ? handler().closed() : { action: doNotRestart, handled: true }),
  };
}

export function serverCommand(script: string, root: string, node: string): ServerCommand {
  return { command: node, args: [script, 'lsp', '--stdio'], options: { cwd: root } };
}

interface Initialized {
  readonly capabilities: { readonly experimental?: unknown };
}

export function protocolRefusal(initialized: Initialized): string | undefined {
  const protocol = (initialized.capabilities.experimental as { semanticCucumber?: { protocol?: unknown } } | undefined)?.semanticCucumber?.protocol;
  if (protocol === undefined) return 'The semantic-cucumber of this project has no language server: update it to 0.1.0 or later.';
  if (protocol === PROTOCOL_VERSION) return undefined;
  return `The semantic-cucumber of this project speaks protocol ${String(protocol)}, this extension knows ${PROTOCOL_VERSION}: update the extension.`;
}
