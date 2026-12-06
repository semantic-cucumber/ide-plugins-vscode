import { escapeHtml } from './view-html';

/** The words of the page itself: the settings it shows are the server's. */
export interface SettingsTexts {
  readonly title: string;
  readonly lead: string;
  readonly saveFor: string;
  readonly workspace: string;
  readonly workspaceTitle: string;
  readonly noWorkspace: string;
  readonly user: string;
  readonly userTitle: string;
  readonly density: string;
  readonly custom: string;
  readonly project: string;
  readonly reset: string;
  readonly backTo: string;
}

export interface SettingsPageOptions {
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
}

/** The settings panel: presets, a switch per feature with what it shows, the project's settings and what they found. */
export function settingsPage(options: SettingsPageOptions, texts: SettingsTexts): string {
  const { cspSource, codiconsHref, nonce } = options;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src ${cspSource}; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${escapeHtml(codiconsHref)}">
<style>
  :root { color-scheme: light dark; --line: var(--vscode-panel-border, rgba(128,128,128,.35)); --muted: var(--vscode-descriptionForeground); --accent: var(--vscode-focusBorder, #3794ff); }
  body { margin: 0 auto; max-width: 860px; padding: 20px 24px 40px; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); background: var(--vscode-editor-background); }
  h1 { font-size: 1.35em; margin: 0 0 4px; }
  h2 { font-size: 1.05em; margin: 26px 0 8px; padding-bottom: 4px; border-bottom: 1px solid var(--line); }
  .lead { color: var(--muted); margin: 0 0 14px; }
  .target { display: flex; align-items: center; gap: 8px; margin: 10px 0 0; color: var(--muted); }
  .segmented { display: inline-flex; border: 1px solid var(--line); border-radius: 4px; overflow: hidden; }
  .segmented button { border: 0; padding: 3px 12px; background: transparent; color: var(--vscode-foreground); font: inherit; cursor: pointer; }
  .segmented button.on { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
  .segmented button:disabled { opacity: .45; cursor: default; }
  .presets { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 8px; }
  .preset { text-align: left; border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; background: var(--vscode-editorWidget-background, transparent); color: var(--vscode-foreground); font: inherit; cursor: pointer; }
  .preset:hover { border-color: var(--accent); }
  .preset.on { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
  .preset strong { display: block; margin-bottom: 2px; }
  .preset span { color: var(--muted); font-size: .92em; }
  .custom { color: var(--muted); font-size: .92em; margin: 6px 0 0; }
  .setting { display: grid; grid-template-columns: auto 1fr; column-gap: 10px; padding: 8px 0; border-bottom: 1px solid color-mix(in srgb, var(--line) 50%, transparent); }
  .setting input[type=checkbox] { margin-top: 3px; accent-color: var(--vscode-button-background); }
  .setting label { font-weight: 600; cursor: pointer; }
  .setting .description { grid-column: 2; color: var(--muted); margin: 2px 0 0; line-height: 1.45; }
  .setting .example { grid-column: 2; margin: 4px 0 0; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); color: var(--vscode-textPreformat-foreground, var(--vscode-foreground)); }
  .setting.off .example { opacity: .45; text-decoration: line-through; }
  .key { color: var(--muted); font-family: var(--vscode-editor-font-family); font-size: .85em; margin-left: 6px; font-weight: normal; }
  .project { padding: 8px 0; border-bottom: 1px solid color-mix(in srgb, var(--line) 50%, transparent); }
  .project .row { display: flex; gap: 6px; align-items: center; margin: 4px 0 0; }
  .project input { flex: 1; padding: 4px 6px; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--line)); border-radius: 2px; }
  .project input:focus { outline: 1px solid var(--accent); }
  .project button { border: 0; border-radius: 2px; padding: 3px 10px; font: inherit; cursor: pointer; color: var(--vscode-button-secondaryForeground); background: var(--vscode-button-secondaryBackground); }
  .project .detected { color: var(--vscode-testing-iconPassed, #73c991); font-size: .92em; margin: 4px 0 0; }
  .project .detected.none { color: var(--vscode-editorWarning-foreground, #cca700); }
</style>
</head>
<body>
<h1>${escapeHtml(texts.title)}</h1>
<p class="lead">${escapeHtml(texts.lead)}</p>
<div class="target"><span>${escapeHtml(texts.saveFor)}</span><div class="segmented" id="target"></div></div>
<h2>${escapeHtml(texts.density)}</h2>
<div class="presets" id="presets"></div>
<p class="custom" id="custom"></p>
<div id="sections"></div>
<h2>${escapeHtml(texts.project)}</h2>
<div id="project"></div>
<script nonce="${nonce}">
  const texts = ${JSON.stringify(texts)};
  const vscode = acquireVsCodeApi();
  const element = (tag, attributes, ...children) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes ?? {})) {
      if (value === undefined || value === false) continue;
      if (name === 'class') node.className = value; else if (name.startsWith('on')) node.addEventListener(name.slice(2), value); else node.setAttribute(name, value === true ? '' : value);
    }
    for (const child of children) if (child !== undefined && child !== null) node.append(child);
    return node;
  };
  const post = (message) => vscode.postMessage(message);

  const draw = (state) => {
    document.getElementById('target').replaceChildren(
      element('button', { type: 'button', class: state.target === 'workspace' ? 'on' : '', 'aria-pressed': String(state.target === 'workspace'), disabled: !state.hasWorkspace, title: state.hasWorkspace ? texts.workspaceTitle : texts.noWorkspace, onclick: () => post({ type: 'target', target: 'workspace' }) }, texts.workspace),
      element('button', { type: 'button', class: state.target === 'user' ? 'on' : '', 'aria-pressed': String(state.target === 'user'), title: texts.userTitle, onclick: () => post({ type: 'target', target: 'user' }) }, texts.user));
    document.getElementById('presets').replaceChildren(...state.presets.map((preset) =>
      element('button', { type: 'button', class: 'preset' + (state.preset === preset.id ? ' on' : ''), 'aria-pressed': String(state.preset === preset.id), 'aria-label': preset.title, 'aria-describedby': 'preset-' + preset.id, onclick: () => post({ type: 'preset', preset: preset.id }) }, element('strong', {}, preset.title), element('span', { id: 'preset-' + preset.id }, preset.description))));
    document.getElementById('custom').textContent = state.preset === undefined ? texts.custom : '';
    document.getElementById('sections').replaceChildren(...state.sections.flatMap((section) => [
      element('h2', {}, section.title),
      ...section.settings.map((setting) => {
        const id = 'setting-' + setting.key.replace(/\\W/g, '-');
        return element('div', { class: 'setting' + (setting.shown ? '' : ' off') },
          element('input', { type: 'checkbox', id, checked: setting.shown, 'aria-describedby': id + '-description ' + id + '-key', onchange: (event) => post({ type: 'toggle', key: setting.key, shown: event.target.checked }) }),
          element('label', { for: id }, setting.title, element('span', { class: 'key', id: id + '-key', 'aria-hidden': 'true' }, setting.key)),
          element('p', { class: 'description', id: id + '-description' }, setting.description),
          element('div', { class: 'example' }, setting.example));
      }),
    ]));
    document.getElementById('project').replaceChildren(...state.project.map((setting) => {
      const input = element('input', { type: 'text', value: setting.value, spellcheck: 'false', 'aria-label': setting.title });
      const commit = () => { if (input.value !== setting.value) post({ type: 'project', key: setting.key, value: input.value.trim() === '' ? undefined : input.value }); };
      input.addEventListener('change', commit);
      input.addEventListener('keydown', (event) => { if (event.key === 'Enter') commit(); });
      return element('div', { class: 'project' },
        element('label', {}, element('strong', {}, setting.title), element('span', { class: 'key' }, setting.key)),
        element('p', { class: 'description', style: 'color: var(--muted); margin: 2px 0 0' }, setting.description),
        element('div', { class: 'row' }, input, setting.value === setting.defaultValue ? undefined : element('button', { type: 'button', title: texts.backTo + ' ' + setting.defaultValue, onclick: () => post({ type: 'project', key: setting.key, value: undefined }) }, texts.reset)),
        setting.detected ? element('p', { class: 'detected' }, setting.detected) : undefined);
    }));
  };

  window.addEventListener('message', (event) => { if (event.data.type === 'state') draw(event.data.state); });
  post({ type: 'ready' });
</script>
</body>
</html>`;
}
