import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createProtocolConnection, StreamMessageReader, StreamMessageWriter } from 'vscode-languageserver-protocol/node';

import { protocolRefusal, serverCommand, serverScript } from '../src/client/server-launch';

/** The project's own language server, spoken to outside VS Code: what the tools draw from. */
export async function serverSession(root: string, node = process.execPath): Promise<{ request<R>(method: string, params: unknown): Promise<R>; close(): void }> {
  const script = serverScript(root, existsSync);
  if (script === undefined) throw new Error(`No @semantic-cucumber/cucumber installed for ${root}`);
  const command = serverCommand(script, root, node);
  const server = spawn(command.command, [...command.args], { cwd: command.options.cwd, stdio: ['pipe', 'pipe', 'inherit'] });
  const connection = createProtocolConnection(new StreamMessageReader(server.stdout), new StreamMessageWriter(server.stdin));
  connection.onRequest('workspace/configuration', ({ items }: { items: unknown[] }) => items.map(() => ({})));
  connection.listen();
  const initialized = await connection.sendRequest<{ capabilities: { experimental?: unknown } }>('initialize', {
    processId: process.pid,
    rootUri: pathToFileURL(root).href,
    workspaceFolders: [{ uri: pathToFileURL(root).href, name: 'project' }],
    capabilities: { workspace: { configuration: true } },
  });
  const refusal = protocolRefusal(initialized);
  if (refusal !== undefined) throw new Error(refusal);
  await connection.sendNotification('initialized', {});
  return {
    request: (method, params) => connection.sendRequest(method, params),
    close: () => {
      connection.dispose();
      server.kill();
    },
  };
}
