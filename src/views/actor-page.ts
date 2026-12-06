/** The actor view's page: one actor or every actor, each link running its command by its index. */
export function actorPage(body: string, nonce: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); padding: 8px 16px; }
  a { color: var(--vscode-textLink-foreground); text-decoration: none; } a:hover { text-decoration: underline; }
  code { font-family: var(--vscode-editor-font-family); }
  section.actor { margin-bottom: 28px; }
  .actor-head { margin: 0 0 2px; display: flex; align-items: center; gap: 8px; }
  h2 { margin: 0 0 2px; font-size: 1.3em; display: flex; align-items: center; gap: 8px; }
  .actor-head h2 { margin: 0; }
  h2 .actor-icon { width: 20px; height: 20px; color: var(--vscode-textLink-foreground); flex-shrink: 0; }
  .actor-head .kind { font-size: .78em; font-weight: normal; text-transform: uppercase; letter-spacing: .06em; color: var(--vscode-descriptionForeground); border: 1px solid var(--vscode-panel-border); border-radius: 3px; padding: 1px 6px; }
  .class-name, .summary, .impl { color: var(--vscode-descriptionForeground); margin: 0 0 6px; font-size: .9em; }
  .warning { color: var(--vscode-editorWarning-foreground); }
  h3.domain { font-size: .8em; text-transform: uppercase; letter-spacing: .06em; color: var(--vscode-textLink-foreground); margin: 16px 0 4px; border-bottom: 1px solid var(--vscode-panel-border); }
  details.action { margin: 4px 0; }
  details.action > summary { cursor: pointer; padding: 3px 0; }
  .action-title { font-weight: 600; }
  .badge { font-size: .8em; padding: 1px 6px; border-radius: 3px; background: var(--vscode-badge-background); color: var(--vscode-badge-foreground); }
  .badge.warning { background: transparent; color: var(--vscode-editorWarning-foreground); }
  .action-body { padding-left: 18px; }
  .feature { margin: 6px 0 2px; }
  ul { margin: 0 0 4px; padding-left: 18px; }
  .no-evidence, .empty { color: var(--vscode-descriptionForeground); font-style: italic; }
  section.others { margin-top: 32px; padding-top: 12px; border-top: 1px solid var(--vscode-panel-border); }
  section.others h3 { font-size: .8em; text-transform: uppercase; letter-spacing: .06em; color: var(--vscode-descriptionForeground); margin: 0 0 8px; }
  section.others ul { list-style: none; padding: 0; margin: 0; }
  section.others li { display: flex; align-items: center; gap: 10px; padding: 4px 0; }
  section.others li a { display: inline-flex; align-items: center; gap: 8px; }
  section.others .actor-icon { width: 16px; height: 16px; color: var(--vscode-textLink-foreground); }
  section.others .kind { font-size: .75em; text-transform: uppercase; letter-spacing: .06em; color: var(--vscode-descriptionForeground); }
</style></head>
<body>${body}
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-command]');
    if (link === null) return;
    event.preventDefault();
    vscode.postMessage({ command: Number(link.dataset.command) });
  });
</script>
</body></html>`;
}
