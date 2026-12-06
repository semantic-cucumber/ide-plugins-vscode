import * as vscode from 'vscode';

export interface LocatedFile {
  readonly uri: vscode.Uri;
  readonly modified: Date;
}

/** The most recent file a setting's glob designates: the last run's model, or its report. */
export class LatestFileLocator implements vscode.Disposable {
  private current: LocatedFile | undefined;
  private readonly watcher: vscode.FileSystemWatcher;
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChange = this.changed.event;

  constructor(
    private readonly setting: string,
    private readonly defaultGlob: string,
  ) {
    this.watcher = vscode.workspace.createFileSystemWatcher(this.glob());
    this.watcher.onDidChange(() => void this.locate());
    this.watcher.onDidCreate(() => void this.locate());
    this.watcher.onDidDelete(() => void this.locate());
    void this.locate();
  }

  get file(): LocatedFile | undefined {
    return this.current;
  }

  dispose(): void {
    this.watcher.dispose();
    this.changed.dispose();
  }

  private glob(): string {
    return vscode.workspace.getConfiguration('semanticCucumber').get(this.setting, this.defaultGlob);
  }

  private async locate(): Promise<void> {
    const uris = await vscode.workspace.findFiles(this.glob(), '**/node_modules/**');
    const dated = await Promise.all(
      uris.map(async (uri) => {
        try {
          return { uri, modified: new Date((await vscode.workspace.fs.stat(uri)).mtime) };
        } catch {
          return undefined;
        }
      }),
    );
    this.current = dated.filter((file): file is LocatedFile => file !== undefined).sort((a, b) => b.modified.getTime() - a.modified.getTime())[0];
    this.changed.fire();
  }
}
