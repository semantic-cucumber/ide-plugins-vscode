import { escapeHtml } from './view-html';

export const LOADING_STYLES = `
  .loading { display: flex; gap: 10px; align-items: center; justify-content: center; padding: 48px 16px; color: var(--vscode-descriptionForeground); }
  .loading .spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--vscode-progressBar-background, #0e70c0); border-right-color: transparent;
    animation: loading-turn .8s linear infinite; }
  @keyframes loading-turn { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .loading .spinner { animation-duration: 3s; } }`;

export function loadingIndicator(label: string): string {
  return `<div class="loading" role="status"><span class="spinner"></span>${escapeHtml(label)}</div>`;
}

export function loadingPage(label: string): string {
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';">
<style>
  body { margin: 0; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); background: var(--vscode-editor-background); }${LOADING_STYLES}
</style></head>
<body>${loadingIndicator(label)}</body></html>`;
}
