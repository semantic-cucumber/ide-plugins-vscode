import { WALK_SCRIPT, WALK_STYLES } from './walk-view';

export interface WizardPageOptions {
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
}

/**
 * The page of an assistant. It holds no logic of its own: it draws the state the server walks — the recap of the
 * answers, the question, the preview — and posts back each answer. A list filters as one types, ↑↓ and Enter choose,
 * Backspace on an empty filter goes back, Escape cancels: the keyboard loses nothing to the quick pick.
 */
export function wizardPage(options: WizardPageOptions): string {
  const { cspSource, codiconsHref, nonce } = options;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src ${cspSource}; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${codiconsHref}">
<style>
  :root { color-scheme: light dark; --line: var(--vscode-panel-border, rgba(128,128,128,.35)); --muted: var(--vscode-descriptionForeground); --accent: var(--vscode-focusBorder, #3794ff); }
  body { margin: 0; padding: 20px 24px 32px; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); background: var(--vscode-editor-background); }
  h1 { font-size: 1.25em; margin: 0 0 4px; }
  .subject { font-family: var(--vscode-editor-font-family); color: var(--muted); margin: 0 0 16px; word-break: break-word; }
  .preview { margin: 16px 0 0; }
${WALK_STYLES}
</style>
</head>
<body>
<h1 id="title"></h1>
<p class="subject" id="subject"></p>
<div class="trail" id="trail"></div>
<div class="walk-card" id="card"></div>
<div class="preview" id="preview" hidden><h3 id="previewTitle"></h3><p class="file" id="file"></p><pre id="code"></pre></div>
<div class="footer">
  <button type="button" class="action" id="back"></button>
  <span class="spacer"></span>
  <button type="button" class="action" id="cancel"></button>
  <button type="button" class="action primary" id="next" hidden></button>
</div>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const post = (message) => vscode.postMessage(message);
${WALK_SCRIPT}
  const walk = createWalk({
    trail: document.getElementById('trail'),
    card: document.getElementById('card'),
    preview: document.getElementById('preview'),
    previewTitle: document.getElementById('previewTitle'),
    file: document.getElementById('file'),
    code: document.getElementById('code'),
    back: document.getElementById('back'),
    cancel: document.getElementById('cancel'),
    next: document.getElementById('next'),
  }, post);

  window.addEventListener('message', (event) => {
    const message = event.data;
    if (message.type === 'state') {
      const state = message.state;
      document.getElementById('title').textContent = state.title;
      document.getElementById('subject').textContent = state.subject;
      walk.show(state);
    }
    if (message.type === 'check') walk.checked(message);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') walk.cancel();
  });
  document.getElementById('cancel').addEventListener('click', () => walk.cancel());
  post({ type: 'ready' });
</script>
</body>
</html>`;
}
