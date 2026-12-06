import * as vscode from 'vscode';
import type { ClientCommands, Command, Location } from '@semantic-cucumber/cucumber/lsp-protocol';

import type { StepHighlights } from './step-highlights';

export function toLocation(location: Location): vscode.Location {
  const { start, end } = location.range;
  return new vscode.Location(vscode.Uri.parse(location.uri), new vscode.Range(start.line, start.character, end.line, end.character));
}

export function isWizardStart(command: Command): command is Command<'semanticCucumber.startWizard'> {
  return command.command === 'semanticCucumber.startWizard';
}

/** A command the server names, run as the client implements it. */
export function runCommand(command: Command): Thenable<unknown> {
  return vscode.commands.executeCommand(command.command, ...command.arguments);
}

export async function reveal({ location, highlightedLines = [], dimmedLines = [] }: ClientCommands['semanticCucumber.reveal'], viewColumn = vscode.ViewColumn.One, highlights?: StepHighlights): Promise<void> {
  const { uri, range } = toLocation(location);
  const editor = await vscode.window.showTextDocument(uri, { selection: range, viewColumn });
  highlights?.show(editor, highlightedLines, dimmedLines);
}

export async function showLocations({ locations, empty }: ClientCommands['semanticCucumber.showLocations']): Promise<void> {
  if (locations.length === 0) {
    void vscode.window.showInformationMessage(empty);
    return;
  }
  const editor = vscode.window.activeTextEditor;
  const converted = locations.map(toLocation);
  if (editor === undefined) {
    await reveal({ location: locations[0]! });
    return;
  }
  await vscode.commands.executeCommand('editor.action.peekLocations', editor.document.uri, editor.selection.active, converted, 'peek');
}

export async function pick({ title, placeholder, items }: ClientCommands['semanticCucumber.pick']): Promise<void> {
  const picked = await vscode.window.showQuickPick(
    items.map((item) => ({ label: item.label, ...(item.description === undefined ? {} : { description: item.description }), item })),
    { title, placeHolder: placeholder },
  );
  if (picked?.item.then !== undefined) await runCommand(picked.item.then);
}

export function registerClientCommands(highlights: StepHighlights): vscode.Disposable[] {
  return [
    vscode.commands.registerCommand('semanticCucumber.reveal', (argument: ClientCommands['semanticCucumber.reveal']) => reveal(argument, vscode.ViewColumn.One, highlights)),
    vscode.commands.registerCommand('semanticCucumber.showLocations', (argument: ClientCommands['semanticCucumber.showLocations']) => showLocations(argument)),
    vscode.commands.registerCommand('semanticCucumber.pick', (argument: ClientCommands['semanticCucumber.pick']) => pick(argument)),
  ];
}
