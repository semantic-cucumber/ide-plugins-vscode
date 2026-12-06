import { describe, expect, it } from 'vitest';

import { launchFailure, restartedOnceServed, nodeFound, projectRootOf, projectRoots, protocolRefusal, servedLine, unservedNotice, serverCommand, serverScript } from '../../src/client/server-launch';

describe('the projects the extension serves', () => {
  it('are the folders holding a semantic-cucumber.json, each once', () => {
    expect(projectRoots(['/w/b/semantic-cucumber.json', '/w/a/semantic-cucumber.json', '/w/a/semantic-cucumber.json'])).toEqual(['/w/a', '/w/b']);
  });

  it('serve a file from the deepest project holding it', () => {
    const roots = ['/w', '/w/apps/shop', '/w/apps/shop-admin'];

    expect(projectRootOf('/w/apps/shop/features/a.feature', roots)).toBe('/w/apps/shop');
    expect(projectRootOf('/w/apps/shop-admin/steps/a.ts', roots)).toBe('/w/apps/shop-admin');
    expect(projectRootOf('/w/tools/x.ts', roots)).toBe('/w');
    expect(projectRootOf('/elsewhere/a.feature', roots)).toBeUndefined();
  });
});

describe('the server of a project', () => {
  it('says, once started, which lib serves which project', () => {
    expect(servedLine('/w/apps/shop', '/w/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js')).toBe(
      '/w/apps/shop: served by /w/node_modules/@semantic-cucumber/cucumber',
    );
  });

  it('is the lib the project installed, found as Node finds it: up the folders, the nearest first', () => {
    const installed = new Set(['/w/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js', '/w/apps/shop/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js']);
    const exists = (path: string) => installed.has(path);

    expect(serverScript('/w/apps/shop', exists)).toBe('/w/apps/shop/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js');
    expect(serverScript('/w/apps/admin', exists)).toBe('/w/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js');
    expect(serverScript('/elsewhere/shop', exists)).toBeUndefined();
  });

  it('is run by the Node the settings name, from the project', () => {
    expect(serverCommand('/w/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js', '/w/shop', '/opt/node22/bin/node')).toEqual({
      command: '/opt/node22/bin/node',
      args: ['/w/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js', 'lsp', '--stdio'],
      options: { cwd: '/w/shop' },
    });
  });

  it('is accepted when it speaks the protocol the extension knows', () => {
    expect(protocolRefusal({ capabilities: { experimental: { semanticCucumber: { protocol: 1 } } } })).toBeUndefined();
  });

  it('is refused, with what to update, when it speaks another one or none', () => {
    expect(protocolRefusal({ capabilities: { experimental: { semanticCucumber: { protocol: 2 } } } })).toBe(
      'The semantic-cucumber of this project speaks protocol 2, this extension knows 1: update the extension.',
    );
    expect(protocolRefusal({ capabilities: {} })).toBe('The semantic-cucumber of this project has no language server: update it to 0.1.0 or later.');
  });
});

describe('the Node.js that runs the server', () => {
  const present = (...files: string[]) => (path: string) => files.includes(path);

  it('is found at the path the settings give, and not found when nothing is there', () => {
    expect(nodeFound('/opt/node22/bin/node', {}, 'darwin', present('/opt/node22/bin/node'), '/w/shop')).toBe(true);
    expect(nodeFound('/no/such/node', {}, 'darwin', present('/opt/node22/bin/node'), '/w/shop')).toBe(false);
  });

  it('is looked for from the project when the settings give a relative path, as the server is launched from there', () => {
    expect(nodeFound('./tools/node', {}, 'darwin', present('/w/shop/tools/node'), '/w/shop')).toBe(true);
  });

  it('is looked for by its name in the folders of the PATH, in their order', () => {
    expect(nodeFound('node', { PATH: '/usr/bin:/usr/local/bin' }, 'linux', present('/usr/local/bin/node'), '/w/shop')).toBe(true);
    expect(nodeFound('node', { PATH: '/usr/bin:/usr/local/bin' }, 'linux', present('/opt/node22/bin/node'), '/w/shop')).toBe(false);
    expect(nodeFound('node', {}, 'linux', present('/usr/local/bin/node'), '/w/shop')).toBe(false);
  });

  it('is looked for on Windows with the extensions an executable may have', () => {
    const environment = { PATH: 'C:\\Windows;C:\\Program Files\\nodejs', PATHEXT: '.COM;.EXE' };

    expect(nodeFound('node', environment, 'win32', present('C:\\Program Files\\nodejs\\node.EXE'), 'C:\\w\\shop')).toBe(true);
    expect(nodeFound('C:\\nodejs\\node.exe', environment, 'win32', present('C:\\nodejs\\node.exe'), 'C:\\w\\shop')).toBe(true);
  });
});

describe('the launch of the server', () => {
  const client = (start: () => Promise<void>, running = true) => {
    const launched = { disposed: false, start, isRunning: () => running, dispose: async () => { launched.disposed = true; } };
    return launched;
  };
  const started = () => client(async () => undefined);
  const failing = () => client(async () => { throw new Error('spawn node ENOENT'); });

  it('is not kept from starting by a Node.js the extension does not find where it looks, a relative folder of the PATH say', async () => {
    expect(await launchFailure(started(), '/w/shop', 'node', () => false)).toBeUndefined();
  });

  it('says Node.js was not found when the server did not start and the extension does not find it either', async () => {
    expect(await launchFailure(failing(), '/w/shop', 'node', () => false)).toMatchObject({ cause: { kind: 'nodeNotFound', project: '/w/shop', node: 'node' } });
  });

  it('says the server did not start, with its error, when the Node.js it was given exists', async () => {
    const failure = await launchFailure(failing(), '/w/shop', 'node', () => true);

    expect(failure?.cause).toEqual({ kind: 'notStarted', project: '/w/shop', node: 'node' });
    expect(String(failure?.error)).toContain('spawn node ENOENT');
  });
  it('lets go of a client that did not start, lest it restart a server no restart of the project stops', async () => {
    const failed = failing();
    const served = started();

    await launchFailure(failed, '/w/shop', 'node', () => true);
    await launchFailure(served, '/w/shop', 'node', () => true);

    expect(failed.disposed).toBe(true);
    expect(served.disposed).toBe(false);
  });

  it('did not start when its server stopped during the launch, which the client resolves as though it ran', async () => {
    const stopped = client(async () => undefined, false);

    const failure = await launchFailure(stopped, '/w/shop', 'node', () => true);

    expect(failure?.cause).toEqual({ kind: 'notStarted', project: '/w/shop', node: 'node' });
    expect(String(failure?.error)).toContain('stopped during its launch');
    expect(stopped.disposed).toBe(true);
  });

  it('still says why the server did not start when letting go of its client fails', async () => {
    const failed = { start: async () => { throw new Error('spawn node ENOENT'); }, isRunning: () => false, dispose: async () => { throw new Error('Client is not running'); } };

    expect(await launchFailure(failed, '/w/shop', 'node', () => false)).toMatchObject({ cause: { kind: 'nodeNotFound' } });
  });
});

describe('a server that stops', () => {
  const DO_NOT_RESTART = 1;
  const RESTART = 2;
  const standing = () => {
    const made = { count: 0 };
    const handler = () => {
      made.count += 1;
      return { error: () => ({ action: 1 as const }), closed: () => ({ action: RESTART }) };
    };
    return { made, handler };
  };

  it('is not restarted before its launch succeeded, lest a server too old restart outside the clients the extension stops', async () => {
    const { made, handler } = standing();

    const closing = await restartedOnceServed(handler, () => false, DO_NOT_RESTART).closed();

    expect(closing).toEqual({ action: DO_NOT_RESTART, handled: true });
    expect(made.count).toBe(0);
  });

  it('is restarted as the client does by default once served, by one handler that keeps its count of restarts', async () => {
    const { made, handler } = standing();
    const restarted = restartedOnceServed(handler, () => true, DO_NOT_RESTART);

    expect(await restarted.closed()).toEqual({ action: RESTART });
    await restarted.closed();
    expect(made.count).toBe(1);
  });
});

describe('why a project is not served, as the search view says it', () => {
  const l10n = { t: (message: string, ...values: string[]) => message.replace(/\{(\d)\}/g, (_, index: string) => values[Number(index)] ?? '') };

  it('names the file to write when the workspace holds no project', () => {
    expect(unservedNotice({ kind: 'noProjectFile' }, l10n)).toBe('No semantic-cucumber.json in this workspace: run semantic-cucumber init in the project, then restart the server.');
  });

  it('names the library to install when the project has none', () => {
    expect(unservedNotice({ kind: 'noLibrary', project: '/w/shop' }, l10n)).toBe('/w/shop: @semantic-cucumber/cucumber is not installed. Run npm install in the project, then restart the server.');
  });

  it('names the Node.js it tried when the server did not start', () => {
    expect(unservedNotice({ kind: 'notStarted', project: '/w/shop', node: 'node' }, l10n)).toBe(
      '/w/shop: the language server did not start with the Node.js "node". Its error is in the Semantic Cucumber output: often a Node.js older than 22, which the setting semanticCucumber.node replaces, or an npm install left unfinished. Then restart the server.',
    );
  });

  it('names the setting to correct when the Node.js it gives was not found', () => {
    expect(unservedNotice({ kind: 'nodeNotFound', project: '/w/shop', node: '/no/such/node' }, l10n)).toBe(
      '/w/shop: Node.js "/no/such/node" was not found. Correct the setting semanticCucumber.node, then restart the server.',
    );
  });

  it('says what to install, or which setting gives its path, when no Node.js is on the PATH of VS Code', () => {
    expect(unservedNotice({ kind: 'nodeNotFound', project: '/w/shop', node: 'node' }, l10n)).toBe(
      '/w/shop: Node.js was not found on the PATH of VS Code. Install Node.js 22 or later, or give its path in the setting semanticCucumber.node, then restart the server.',
    );
  });

  it('says why the library was refused, with what to update', () => {
    const reason = 'The semantic-cucumber of this project has no language server: update it to 0.1.0 or later.';

    expect(unservedNotice({ kind: 'refused', project: '/w/shop', reason }, l10n)).toBe(`/w/shop: ${reason}`);
  });
});

