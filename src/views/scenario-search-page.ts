import type { ScenarioSearchView } from '@semantic-cucumber/cucumber/lsp-protocol';

import { escapeHtml, systemIcon } from './view-html';

/** The search as the page draws it: each system of a result given the icon of its family. */
export interface PresentedSearch extends Omit<ScenarioSearchView, 'results' | 'facets'> {
  readonly facets: readonly (ScenarioSearchView['facets'][number] & { readonly values: readonly (ScenarioSearchView['facets'][number]['values'][number] & { readonly icon?: string })[] })[];
  readonly results: readonly (Omit<ScenarioSearchView['results'][number], 'systems'> & { readonly systems: readonly { readonly icon: string; readonly title: string }[] })[];
}

/** A value of the effects is a kind of system: it takes the icon a system of that kind has in the results. */
export function presentSearch(view: ScenarioSearchView): PresentedSearch {
  return {
    ...view,
    facets: view.facets.map((facet) => (facet.group === 'effect' ? { ...facet, values: facet.values.map((value) => ({ ...value, icon: systemIcon(value.value) })) } : facet)),
    results: view.results.map((result) => ({ ...result, systems: result.systems.map((system) => ({ icon: systemIcon(system.kind), title: `${system.name} — ${system.kindLabel}` })) })),
  };
}

export interface ScenarioSearchPageOptions {
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
}

/** The words of the page itself, around what the server says. */
export interface ScenarioSearchTexts {
  readonly needsRun: string;
  readonly none: string;
  readonly removeFilter: string;
  readonly restart: string;
  readonly valueWithNone: string;
  readonly valueWithOne: string;
  readonly valueWithMany: string;
}

/**
 * The page of the scenario search, laid out for a side bar: the text search, the rankings, the facets folded by
 * group, then the results — each a click away from its line. It keeps its query across reloads and asks the
 * extension for each search: the ranking, the facets and their counts are the server's, never the page's.
 */
export function scenarioSearchPage(options: ScenarioSearchPageOptions, texts: ScenarioSearchTexts): string {
  const { cspSource, codiconsHref, nonce } = options;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src ${cspSource}; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${escapeHtml(codiconsHref)}">
<style>
  :root { color-scheme: light dark; --line: var(--vscode-panel-border, rgba(128,128,128,.35)); --muted: var(--vscode-descriptionForeground); --accent: var(--vscode-focusBorder, #3794ff); }
  body { margin: 0; padding: 8px 10px 24px; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); background: var(--vscode-sideBar-background, var(--vscode-editor-background)); }
  input.search { box-sizing: border-box; width: 100%; padding: 4px 6px; color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--line)); border-radius: 2px; font: inherit; }
  input.search:focus { outline: 1px solid var(--accent); }
  .views, .picked { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 0; }
  .chip { border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px; background: transparent; color: var(--vscode-foreground); font: inherit; font-size: .92em; cursor: pointer; }
  .chip:hover:not(:disabled) { border-color: var(--accent); }
  .chip.on { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border-color: transparent; }
  .chip:disabled { opacity: .45; cursor: default; }
  .chip .count { opacity: .7; margin-left: 4px; }
  details { margin: 6px 0 0; }
  summary { cursor: pointer; color: var(--muted); font-size: .85em; text-transform: uppercase; letter-spacing: .04em; padding: 2px 0; }
  summary .count { text-transform: none; margin-left: 4px; color: var(--vscode-foreground); }
  details .values { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0 2px; }
  .disabled-note { color: var(--muted); font-size: .9em; margin: 2px 0; }
  .bar { display: flex; align-items: center; gap: 6px; margin: 10px 0 4px; padding: 6px 0 0; border-top: 1px solid var(--line); }
  .bar .total { flex: 1; color: var(--muted); }
  button.action { border: 0; border-radius: 2px; padding: 2px 10px; font: inherit; cursor: pointer; color: var(--vscode-button-foreground); background: var(--vscode-button-background); }
  button.action:disabled { opacity: .5; cursor: default; }
  .result { display: block; box-sizing: border-box; width: 100%; padding: 5px 6px; border: 0; border-radius: 3px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
  .result .name, .result .where { display: block; }
  .result:hover, .result:focus { background: var(--vscode-list-hoverBackground); outline: none; }
  .result:focus-visible { outline: 1px solid var(--accent); }
  .name { font-weight: 600; word-break: break-word; }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin: 2px 0 0; color: var(--muted); font-size: .92em; }
  .meta .codicon { font-size: 14px; }
  .case { border-radius: 999px; padding: 0 6px; font-size: .9em; border: 1px solid currentColor; }
  .case.passed { color: var(--vscode-testing-iconPassed, #73c991); }
  .case.warning { color: var(--vscode-editorWarning-foreground, #d7a65f); }
  .case.failed { color: var(--vscode-errorForeground, #f48771); }
  .case.unchecked { color: var(--muted); }
  .searchline { display: flex; align-items: center; gap: 4px; }
  .searchline input.search { flex: 1; min-width: 0; }
  .effects { display: flex; gap: 2px; }
  .effects button { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 1px solid transparent; border-radius: 3px; background: transparent; color: var(--muted); cursor: pointer; }
  .effects button:hover:not(:disabled) { color: var(--vscode-foreground); background: var(--vscode-toolbar-hoverBackground); }
  .effects button[aria-pressed="true"] { color: var(--vscode-inputOption-activeForeground, var(--vscode-foreground)); background: var(--vscode-inputOption-activeBackground); border-color: var(--vscode-inputOption-activeBorder, var(--accent)); }
  .effects button:disabled { opacity: .4; cursor: default; }
  .defect-count { border-radius: 999px; padding: 0 6px; font-size: .85em; font-weight: 600; color: var(--vscode-list-warningForeground, var(--vscode-editorWarning-foreground)); border: 1px solid currentColor; }
  .defect-count.failed { color: var(--vscode-list-errorForeground, var(--vscode-errorForeground)); }
  .defects { display: block; margin: 3px 0 0; font-size: .92em; }
  .defects [role="listitem"] { display: flex; align-items: center; gap: 4px; }
  .defects .warning { color: var(--vscode-list-warningForeground, var(--vscode-editorWarning-foreground)); }
  .defects .failed { color: var(--vscode-list-errorForeground, var(--vscode-errorForeground)); }
  .defects .codicon { font-size: 14px; }
  .where { color: var(--muted); font-size: .85em; font-family: var(--vscode-editor-font-family); word-break: break-all; }
  .empty { color: var(--muted); padding: 8px 2px; }
  .hint { color: var(--muted); font-size: .9em; margin: 6px 0 0; }
  .unserved { margin: 4px 0 10px; }
  .unserved p { margin: 0 0 8px; color: var(--vscode-foreground); }
</style>
</head>
<body>
<div class="unserved" id="unserved" hidden></div>
<div class="searchline"><input class="search" id="text" type="search"><div class="effects" id="effects" role="group"></div></div>
<div class="views" id="views" role="tablist"></div>
<p class="hint" id="viewHint"></p>
<div class="picked" id="picked"></div>
<div id="facets"></div>
<div class="bar"><span class="total" id="total"></span><button type="button" class="action" id="run" hidden></button></div>
<div id="results" role="list"></div>
<script nonce="${nonce}">
  const texts = ${JSON.stringify(texts)};
  const vscode = acquireVsCodeApi();
  const saved = vscode.getState() ?? {};
  let query = saved.query ?? { text: '', ranking: 'all', filters: {} };
  let open = saved.open ?? {};
  let search;
  const text = document.getElementById('text');
  text.value = query.text;

  const element = (tag, attributes, ...children) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes ?? {})) {
      if (value === undefined || value === false) continue;
      if (name === 'class') node.className = value; else if (name.startsWith('on')) node.addEventListener(name.slice(2), value); else node.setAttribute(name, value === true ? '' : value);
    }
    for (const child of children) if (child !== undefined && child !== null) node.append(child);
    return node;
  };
  const icon = (name, title) => element('i', title ? { class: 'codicon codicon-' + name, title, role: 'img', 'aria-label': title } : { class: 'codicon codicon-' + name, 'aria-hidden': 'true' });
  const remember = () => vscode.setState({ query, open });
  const ask = () => { remember(); vscode.postMessage({ type: 'query', query }); };
  const run = (command) => vscode.postMessage({ type: 'command', command });
  const toggle = (group, value) => {
    const picked = query.filters[group] ?? [];
    query = { ...query, filters: { ...query.filters, [group]: picked.includes(value) ? picked.filter((candidate) => candidate !== value) : [...picked, value] } };
    ask();
  };

  const drawRankings = () => {
    text.placeholder = search.placeholder;
    text.setAttribute('aria-label', search.placeholder);
    document.getElementById('views').replaceChildren(...search.rankings.map((ranking) => element('button', {
      type: 'button', role: 'tab', class: 'chip' + (ranking.ranking === query.ranking ? ' on' : ''), disabled: !ranking.enabled,
      title: ranking.enabled ? ranking.description : texts.needsRun,
      onclick: () => { query = { ...query, ranking: ranking.ranking }; ask(); },
    }, ranking.label)));
    document.getElementById('viewHint').textContent = search.rankings.find((ranking) => ranking.ranking === query.ranking)?.description ?? '';
  };

  const drawFacets = () => {
    document.getElementById('picked').replaceChildren(...search.facets.flatMap((facet) => facet.values.filter((value) => value.picked).map((value) =>
      element('button', { type: 'button', class: 'chip on', title: texts.removeFilter, onclick: () => toggle(facet.group, value.value) }, facet.label + ': ' + value.label + ' ', icon('close')))));
    const effects = search.facets.find((facet) => facet.group === 'effect');
    const effectsGroup = document.getElementById('effects');
    effectsGroup.setAttribute('aria-label', effects?.label ?? '');
    effectsGroup.replaceChildren(...(effects?.values ?? []).map((value) => {
      const heard = (value.count === 1 ? texts.valueWithOne : texts.valueWithMany).replace('{1}', () => String(value.count)).replace('{0}', () => value.label);
      return element('button', { type: 'button', 'aria-label': heard, title: heard, 'aria-pressed': value.picked ? 'true' : 'false', onclick: () => toggle('effect', value.value) }, icon(value.icon));
    }));
    document.getElementById('facets').replaceChildren(...search.facets.filter((facet) => facet.group !== 'effect').map((facet) => {
      const details = element('details', { open: open[facet.group] === true },
        element('summary', {}, facet.label, element('span', { class: 'count' }, facet.enabled ? String(facet.values.length) : '')),
        !facet.enabled
          ? element('p', { class: 'disabled-note' }, texts.needsRun)
          : facet.values.length === 0
            ? element('p', { class: 'disabled-note' }, texts.none)
            : element('div', { class: 'values' }, ...facet.values.map((value) => element('button', {
                type: 'button', class: 'chip' + (value.picked ? ' on' : ''), disabled: value.count === 0 && !value.picked,
                'aria-label': (value.count === 0 ? texts.valueWithNone : value.count === 1 ? texts.valueWithOne : texts.valueWithMany).replace('{1}', () => String(value.count)).replace('{0}', () => value.label),
                onclick: () => toggle(facet.group, value.value),
              }, value.label, element('span', { class: 'count' }, String(value.count))))));
      details.addEventListener('toggle', () => { open = { ...open, [facet.group]: details.open }; remember(); });
      return details;
    }));
  };

  const drawResults = () => {
    document.getElementById('total').textContent = search.count;
    const runButton = document.getElementById('run');
    runButton.hidden = search.run === undefined;
    if (search.run !== undefined) {
      runButton.replaceChildren(icon('play'), ' ' + search.run.title);
      runButton.onclick = () => run(search.run);
    }
    const results = document.getElementById('results');
    if (search.results.length === 0) { results.replaceChildren(element('p', { class: 'empty' }, search.empty ?? '')); return; }
    results.replaceChildren(...search.results.map((result) => {
      const openIt = () => { if (result.scenario.link) run(result.scenario.link); };
      return element('div', { role: 'listitem' }, element('button', { type: 'button', class: 'result', title: result.reason, onclick: openIt },
        element('span', { class: 'name' }, result.scenario.text),
        element('span', { class: 'meta' },
          result.defects ? element('span', { class: 'defect-count ' + result.defects.intention }, String(result.defects.count)) : undefined,
          result.badge ? element('span', { class: 'case ' + (result.badge.intention ?? '') }, result.badge.text) : undefined,
          ...result.systems.map((system) => icon(system.icon, system.title)),
          result.defects ? undefined : element('span', {}, result.reason)),
        // A button holds phrasing content only: the list is made of spans, said a list by its roles.
        result.defects ? element('span', { class: 'defects', role: 'list' }, ...result.defects.items.map((item) =>
          element('span', { class: item.intention, role: 'listitem' }, icon(item.intention === 'failed' ? 'error' : 'warning'), element('strong', {}, String(item.count)), ' ' + item.label))) : undefined,
        element('span', { class: 'where' }, result.file)));
    }));
  };

  let typing;
  text.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => { query = { ...query, text: text.value }; ask(); }, 150); });
  const drawUnserved = (notices) => {
    const unserved = document.getElementById('unserved');
    unserved.hidden = false;
    unserved.replaceChildren(...notices.map((notice) => element('p', {}, notice)),
      element('button', { type: 'button', class: 'action', onclick: () => run({ title: texts.restart, command: 'semanticCucumber.refresh', arguments: [] }) }, icon('refresh'), ' ' + texts.restart));
  };

  window.addEventListener('message', (event) => {
    if (event.data.type === 'unserved') { drawUnserved(event.data.notices); return; }
    if (event.data.type !== 'search') return;
    document.getElementById('unserved').hidden = true;
    search = event.data.search;
    drawRankings();
    drawFacets();
    drawResults();
  });
  ask();
</script>
</body>
</html>`;
}
