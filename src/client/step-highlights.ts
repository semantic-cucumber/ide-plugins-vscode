import * as vscode from 'vscode';

/**
 * The steps a narrowed search finds touching what it was narrowed to, highlighted in the scenario it opens, the others
 * dimmed. One set at a time: opening another scenario, or searching again, takes the last one away.
 */
export class StepHighlights implements vscode.Disposable {
  private readonly type = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: new vscode.ThemeColor('editor.rangeHighlightBackground'),
    overviewRulerColor: new vscode.ThemeColor('editorOverviewRuler.rangeHighlightForeground'),
    overviewRulerLane: vscode.OverviewRulerLane.Full,
  });
  private readonly dimmed = vscode.window.createTextEditorDecorationType({ opacity: '0.5' });

  show(editor: vscode.TextEditor, highlighted: readonly number[], dimmed: readonly number[]): void {
    this.clear();
    const rangesOf = (lines: readonly number[]) => lines.map((line) => editor.document.lineAt(line).range);
    editor.setDecorations(this.type, rangesOf(highlighted));
    editor.setDecorations(this.dimmed, rangesOf(dimmed));
  }

  clear(): void {
    for (const editor of vscode.window.visibleTextEditors) {
      editor.setDecorations(this.type, []);
      editor.setDecorations(this.dimmed, []);
    }
  }

  dispose(): void {
    this.type.dispose();
    this.dimmed.dispose();
  }
}
