import * as assert from 'node:assert/strict';
import * as vscode from 'vscode';

/**
 * Runs inside the VS Code extension host, against test/integration/workspace, the server being the lib's own: what the
 * server says is tested in the lib; here, that the extension serves it, opens what it names and runs what it lists.
 */
export async function run(): Promise<void> {
  const root = vscode.workspace.workspaceFolders![0]!.uri;
  const feature = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(root, 'features/orders/orders.feature'));
  await vscode.window.showTextDocument(feature);

  const deleteLine = lineOf(feature, 'When a customer deletes the order');
  const definitions = await eventually(async () => {
    const found = await vscode.commands.executeCommand<(vscode.Location | vscode.LocationLink)[]>(
      'vscode.executeDefinitionProvider', feature.uri, new vscode.Position(deleteLine, feature.lineAt(deleteLine).text.indexOf('deletes')),
    );
    assert.equal(found.length, 1, 'the server answers: a step goes to its definition');
    return found;
  }, 150);
  const target = definitions[0]!;
  assert.match(('targetUri' in target ? target.targetUri : target.uri).path, /steps\/orders\.steps\.ts$/);

  const listLine = lineOf(feature, 'When a customer lists the orders');
  const hovers = await vscode.commands.executeCommand<vscode.Hover[]>('vscode.executeHoverProvider', feature.uri, new vscode.Position(listLine, feature.lineAt(listLine).text.indexOf('lists')));
  assert.match(textOf(hovers), /Use case \[List the orders\]/, `a hover names the use case the step plays: ${textOf(hovers)}`);

  const undefinedLine = lineOf(feature, 'And nobody wrote this step');
  const onUndefined = await eventually(async () => {
    const found = vscode.languages.getDiagnostics(feature.uri).find((diagnostic) => diagnostic.range.start.line === undefinedLine);
    assert.ok(found, 'an undefined step is a problem');
    return found;
  });
  const fixes = await vscode.commands.executeCommand<vscode.CodeAction[]>('vscode.executeCodeActionProvider', feature.uri, onUndefined.range, vscode.CodeActionKind.QuickFix.value);
  const create = fixes.find((fix) => fix.command?.command === 'semanticCucumber.startWizard');
  assert.ok(create, `an undefined step offers to create its definition: ${fixes.map((fix) => fix.title).join(' | ')}`);
  void vscode.commands.executeCommand(create.command!.command, ...create.command!.arguments!);
  await vscode.window.tabGroups.close(await webviewTab('Create a definition'));
  await vscode.window.showTextDocument(feature);

  const scenarioLine = lineOf(feature, 'Scenario: A customer lists their orders');
  const lenses = await eventually(async () => {
    const found = await vscode.commands.executeCommand<vscode.CodeLens[]>('vscode.executeCodeLensProvider', feature.uri, 100);
    assert.ok(found.some((lens) => lens.command?.command === 'semanticCucumber.openView'), 'the lenses open the views');
    return found;
  });
  const openOn = (kind: string) => lenses.find((lens) => lens.range.start.line === scenarioLine && (lens.command?.arguments?.[0] as { kind?: string } | undefined)?.kind === kind);
  const boxLens = openOn('box');
  assert.ok(boxLens, 'a scenario the last run played opens its Box');
  await vscode.commands.executeCommand(boxLens.command!.command, ...boxLens.command!.arguments!);
  await vscode.window.tabGroups.close(await webviewTab('Box — A customer lists their orders'));

  assert.equal(openOn('composer'), undefined, 'no lens opens the composer, not delivered with 0.1.0');

  await vscode.commands.executeCommand('semanticCucumber.showActorView');
  await vscode.window.tabGroups.close(await webviewTab('Actor view — all actors'));
  await vscode.commands.executeCommand('semanticCucumber.showSettings');
  await vscode.window.tabGroups.close(await webviewTab('Semantic Cucumber settings'));
  await vscode.commands.executeCommand('semanticCucumber.searchScenarios');

  const editor = await vscode.window.showTextDocument(feature);
  editor.selection = new vscode.Selection(scenarioLine + 1, 6, scenarioLine + 1, 6);
  await eventually(async () => {
    await vscode.commands.executeCommand('testing.runAtCursor');
    const args = JSON.parse(new TextDecoder().decode(await vscode.workspace.fs.readFile(vscode.Uri.joinPath(root, 'reports/ide/args.json')))) as string[];
    assert.equal(args[0], 'run');
    assert.ok(args.some((arg) => arg === `features/orders/orders.feature:${scenarioLine + 1}`), `the Testing view runs that scenario alone: ${args.join(' ')}`);
    assert.ok(args[args.indexOf('--reports') + 1]?.endsWith('reports/ide'), 'into reports of its own, the full run kept');
  }, 100);
}

function textOf(hovers: readonly vscode.Hover[]): string {
  return hovers.flatMap((hover) => hover.contents.map((content) => (typeof content === 'string' ? content : content.value))).join('\n');
}

/** The page of that title, once open. */
function webviewTab(label: string): Promise<vscode.Tab> {
  return eventually(async () => {
    const tab = vscode.window.tabGroups.all.flatMap((group) => group.tabs).find((candidate) => candidate.input instanceof vscode.TabInputWebview && candidate.label === label);
    assert.ok(tab, `a page "${label}" opens: ${vscode.window.tabGroups.all.flatMap((group) => group.tabs).map((candidate) => candidate.label).join(' | ')}`);
    return tab;
  });
}

/** Retries until it holds: the server starting, a run, a file watcher take their time. */
async function eventually<T>(attempt: () => Promise<T>, tries = 50): Promise<T> {
  for (let index = 1; ; index += 1) {
    try {
      return await attempt();
    } catch (error) {
      if (index >= tries) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
}

function lineOf(document: vscode.TextDocument, text: string): number {
  const line = document.getText().split('\n').findIndex((content) => content.includes(text));
  assert.ok(line >= 0, `no line "${text}"`);
  return line;
}
