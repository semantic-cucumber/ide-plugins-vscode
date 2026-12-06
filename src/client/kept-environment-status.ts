import { readFileSync } from 'node:fs';
import * as vscode from 'vscode';

import { keptEnvironmentLabel } from './environment-events';

interface Kept {
  readonly name: string;
  readonly sessionFile: string;
  readonly idleMinutes: number;
}

const KEPT_KEY = 'semanticCucumber.keptEnvironment';
const REFRESH_MS = 15_000;

/** The environment a run kept, in the status bar until it stops: a click stops it at once. */
export class KeptEnvironmentStatus implements vscode.Disposable {
  private readonly item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 50);
  private readonly timer: ReturnType<typeof setInterval>;

  constructor(private readonly state: vscode.Memento) {
    this.item.command = 'semanticCucumber.stopEnvironment';
    this.item.tooltip = vscode.l10n.t('Semantic Cucumber: the environment kept for the next runs. Click to stop it now.');
    this.timer = setInterval(() => this.refresh(), REFRESH_MS);
    this.refresh();
  }

  track(kept: Kept): void {
    void this.state.update(KEPT_KEY, kept);
    this.refresh();
  }

  refresh(): void {
    const kept = this.state.get<Kept>(KEPT_KEY);
    const label = kept === undefined ? undefined : keptEnvironmentLabel(kept, sessionIn(kept.sessionFile), Date.now());
    if (label === undefined) {
      this.item.hide();
      return;
    }
    this.item.text = `$(server-environment) ${label}`;
    this.item.show();
  }

  dispose(): void {
    clearInterval(this.timer);
    this.item.dispose();
  }
}

function sessionIn(file: string): { readonly lastRunAt: number; readonly runningPid?: number } | undefined {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
}
