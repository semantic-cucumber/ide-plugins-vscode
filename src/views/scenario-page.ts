import { BOX_STYLES, BOX_WIRES_SCRIPT } from './box-assets';
import { escapeHtml } from './view-html';

export interface ScenarioPageOptions {
  /** The webview's own source, allowed to serve the icons' stylesheet and font. */
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
  readonly labels: { readonly box: string; readonly sequence: string; readonly close: string };
  /** When the run was. */
  readonly run: string;
  /** Said when the feature changed since the run. */
  readonly stale?: string;
  /** The label of the link to the whole report, absent when there is none. */
  readonly fullReport?: string;
}

export interface ScenarioViews {
  readonly box: string;
  readonly sequence: string;
}

/** The scenario panel's page: a bar with the Box / Sequence switch, both views, the detail dialog, and the script that wires and drives them. */
export function scenarioPage(views: ScenarioViews, options: ScenarioPageOptions): string {
  const { cspSource, codiconsHref, nonce } = options;
  const { labels } = options;
  const stale = options.stale === undefined ? '' : `<span class="stale"><i class="codicon codicon-warning"></i> ${escapeHtml(options.stale)}</span>`;
  const full = options.fullReport === undefined ? '' : `<a href="#" id="full">${escapeHtml(options.fullReport)} <i class="codicon codicon-link-external"></i></a>`;
  return `<!doctype html>
<html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src ${cspSource}; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${codiconsHref}">
<style>
  :root { color-scheme: light dark; --line: var(--vscode-panel-border, rgba(128,128,128,.35)); --card: var(--vscode-editorWidget-background, var(--vscode-editor-background));
    --muted: var(--vscode-descriptionForeground); --ok: var(--vscode-testing-iconPassed, #3fb950); --ko: var(--vscode-testing-iconFailed, #f85149);
    --warn: var(--vscode-editorWarning-foreground, #d29922); --accent: var(--vscode-focusBorder, #3794ff); }
  body { margin: 0; padding: 0 0 24px; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground);
    background: color-mix(in srgb, var(--vscode-editor-background) 75%, #000 25%); min-height: 100vh; }
  a { color: var(--vscode-textLink-foreground); text-decoration: none; cursor: pointer; } a:hover { text-decoration: underline; }
  code, pre { font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); }
  .bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 6px 16px; color: var(--muted); font-size: .9em; }
  .bar .push { margin-left: auto; }
  .switch { display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
  .switch button { border: 0; padding: 3px 12px; background: transparent; color: var(--vscode-foreground); cursor: pointer; font: inherit; }
  .switch button.on { background: var(--vscode-button-background, var(--accent)); color: var(--vscode-button-foreground, #fff); }
  .seq-view { margin: 8px 16px 0; padding: 12px 16px; border-radius: 10px; background: var(--vscode-editor-background); border: 1px solid var(--line); overflow-x: auto; }
  .seq-svg { display: block; width: 100%; margin: 0 auto; font-family: var(--vscode-font-family); }
  .seq-life { stroke: var(--line); stroke-width: 1.3; stroke-dasharray: 2 5; }
  .seq-head rect { fill: var(--card); stroke: var(--line); }
  .seq-head text { fill: var(--vscode-foreground); font-size: 12px; font-weight: 600; }
  .seq-head-sut rect { stroke: var(--accent); stroke-width: 1.6; fill: color-mix(in srgb, var(--accent) 10%, var(--vscode-editor-background)); }
  .seq-head-sut text { fill: var(--accent); }
  .seq-icon { stroke: var(--muted); } .seq-icon-fill { fill: var(--muted); stroke: none; }
  .seq-head-sut .seq-icon { stroke: var(--accent); } .seq-head-sut .seq-icon-fill { fill: var(--accent); stroke: none; }
  .seq-hit { --seq: var(--muted); cursor: pointer; }
  .seq-c-http-in { --seq: var(--vscode-charts-green, var(--ok)); } .seq-c-http-out { --seq: var(--vscode-charts-blue, var(--accent)); }
  .seq-c-db { --seq: var(--vscode-charts-orange, var(--warn)); } .seq-c-messaging-publish, .seq-c-messaging-consume { --seq: var(--vscode-charts-purple, #b180d7); }
  .seq-row { fill: transparent; } .seq-hit:hover .seq-row { fill: var(--vscode-list-hoverBackground, rgba(128,128,128,.08)); }
  .seq-message { stroke: var(--seq); stroke-width: 1.8; fill: none; }
  .seq-return { stroke: var(--seq); stroke-width: 1.2; stroke-dasharray: 4 3; opacity: .6; }
  .seq-head-arrow { fill: var(--seq); }
  .seq-label { fill: var(--vscode-foreground); font-size: 11px; } .seq-label-return { fill: var(--muted); font-style: italic; }
  .seq-hit:hover .seq-label { fill: var(--vscode-textLink-foreground); }
  .seq-foot { text-align: center; color: var(--muted); font-size: .85em; }
  .seq-technical { max-width: 640px; margin: 0 auto; font-size: .9em; } .seq-technical summary { cursor: pointer; color: var(--muted); }
  .seq-empty { margin: 8px 16px 0; padding: 40px 16px; text-align: center; border-radius: 10px; background: var(--vscode-editor-background); border: 1px solid var(--line); }
  .seq-declared { color: var(--accent); margin-bottom: 4px; }
  .seq-effect { margin-bottom: 8px; }
  .seq-attributes, .seq-table table { border-collapse: collapse; font-size: .85em; width: 100%; }
  .seq-attributes th, .seq-attributes td, .seq-table th, .seq-table td { text-align: left; vertical-align: top; padding: 3px 8px; border-top: 1px solid var(--line); }
  .seq-attributes th { font-family: var(--vscode-editor-font-family); font-weight: normal; color: var(--muted); white-space: nowrap; }
  .seq-attributes td { word-break: break-all; }
  .seq-table { overflow: auto; max-height: 50vh; }
  .stale { color: var(--warn); }
${BOX_STYLES}
  pre { margin: 4px 0 8px; padding: 8px 10px; border-radius: 4px; background: var(--vscode-textCodeBlock-background); overflow: auto; max-height: 50vh; }
  dialog { max-width: min(760px, 90vw); border: 1px solid var(--line); border-radius: 8px; background: var(--vscode-editor-background); color: var(--vscode-foreground); padding: 12px 16px; }
  dialog::backdrop { background: rgba(0,0,0,.45); }
  dialog header { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 6px; }
  dialog button { border: 0; background: transparent; color: var(--vscode-foreground); cursor: pointer; font-size: 16px; }
</style></head>
<body>
<div class="bar"><span class="switch"><button type="button" data-view="box" class="on">${escapeHtml(labels.box)}</button><button type="button" data-view="sequence">${escapeHtml(labels.sequence)}</button></span><span>${escapeHtml(options.run)}</span>${stale}<span class="push">${escapeHtml(labels.close)}</span>${full}</div>
<div id="view-box">${views.box}</div>
<div id="view-sequence" hidden>${views.sequence}</div>
<dialog id="payloads"><header><strong id="payloads-title"></strong><button type="button" id="payloads-close" aria-label="Close"><i class="codicon codicon-close"></i></button></header><div id="payloads-body"></div></dialog>
<script nonce="${nonce}">
  ${BOX_WIRES_SCRIPT}
  const vscode = acquireVsCodeApi();
  const dialog = document.getElementById('payloads');
  const openDialog = (title, template) => {
    document.getElementById('payloads-title').textContent = title;
    document.getElementById('payloads-body').replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
  };
  const showView = (view) => {
    document.querySelectorAll('.switch button').forEach((button) => button.classList.toggle('on', button.dataset.view === view));
    document.getElementById('view-box').hidden = view !== 'box';
    document.getElementById('view-sequence').hidden = view !== 'sequence';
    if (view === 'box') redrawBox();
    vscode.setState({ view });
  };
  showView((vscode.getState() || {}).view || 'box');
  document.getElementById('payloads-close').addEventListener('click', () => dialog.close());
  document.addEventListener('click', (event) => {
    const switcher = event.target.closest('.switch button');
    if (switcher !== null) { showView(switcher.dataset.view); return; }
    const payload = event.target.closest('[data-payload]');
    if (payload !== null) { openDialog(payload.closest('.card, .trigger').querySelector('.card-name').textContent, payload.nextElementSibling); return; }
    const detail = event.target.closest('[data-detail]');
    if (detail !== null) {
      event.preventDefault();
      const template = document.getElementById('seq-detail-' + detail.dataset.detail);
      openDialog(template.dataset.title, template);
      return;
    }
    const target = event.target.closest('[data-command], #full');
    if (target === null) return;
    event.preventDefault();
    if (target.id === 'full') vscode.postMessage({ openFullReport: true });
    else vscode.postMessage({ command: Number(target.dataset.command) });
  });
  addEventListener('message', (event) => { if (event.data.view) showView(event.data.view); });
  addEventListener('keydown', (event) => { if (event.key === 'Escape' && !dialog.open) vscode.postMessage({ close: true }); });
</script>
</body></html>`;
}
