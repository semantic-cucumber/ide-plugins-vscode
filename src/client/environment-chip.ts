import * as vscode from 'vscode';

const filled = new vscode.ThemeColor('statusBarItem.warningBackground');
const onFilled = new vscode.ThemeColor('statusBarItem.warningForeground');
const lineHighlight = new vscode.ThemeColor('editor.rangeHighlightBackground');

/** Beside each scenario a run plays, what the run does with the environment while it gets ready (lib 074 · 4). */
export class EnvironmentChip implements vscode.Disposable {
  // `textDecoration` is the documented way in for the CSS the attachment options lack (radius, padding).
  // At the start of the line, next to the gutter's run status, and filled: an outline at the end went unseen.
  private readonly type = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: lineHighlight,
    overviewRulerColor: filled,
    before: { backgroundColor: filled, color: onFilled, margin: '0 1em 0 0', textDecoration: 'none; border-radius: 4px; padding: 0 6px; font-weight: bold' },
  });
  private shown: { readonly items: readonly vscode.TestItem[]; readonly label: string; readonly message: string } | undefined;
  private readonly subscription = vscode.window.onDidChangeVisibleTextEditors(() => this.paint());

  show(items: readonly vscode.TestItem[], label: string, message: string): void {
    this.shown = { items, label, message };
    this.paint();
  }

  clear(): void {
    this.shown = undefined;
    this.paint();
  }

  dispose(): void {
    this.subscription.dispose();
    this.type.dispose();
  }

  private paint(): void {
    for (const editor of vscode.window.visibleTextEditors) {
      const items = (this.shown?.items ?? []).filter((item) => item.uri?.fsPath === editor.document.uri.fsPath && item.range !== undefined);
      editor.setDecorations(
        this.type,
        items.map((item) => ({
          range: editor.document.lineAt(item.range!.start.line).range,
          hoverMessage: this.shown!.message,
          renderOptions: { before: { contentText: `⏳ ${this.shown!.label}` } },
        })),
      );
    }
  }
}
