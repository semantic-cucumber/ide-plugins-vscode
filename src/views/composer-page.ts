import { BOX_STYLES, BOX_WIRES_SCRIPT } from './box-assets';
import { LOADING_STYLES, loadingIndicator } from './loading-html';
import { OBSERVED_STYLES } from './observed-html';
import { USE_CASE_MODAL_STYLES } from './use-case-modal';
import { escapeHtml } from './view-html';
import { WALK_SCRIPT, WALK_STYLES } from './walk-view';

export interface ComposerPageOptions {
  readonly cspSource: string;
  readonly codiconsHref: string;
  readonly nonce: string;
}

/** The words of the page itself: what it composes is the server's. */
export interface ComposerTexts {
  readonly lead: string;
  readonly scenario: string;
  readonly leftToWrite: string;
  readonly newScenario: string;
  readonly writeNow: string;
  readonly loading: string;
  readonly marks: { readonly done: string; readonly partial: string; readonly fill: string; readonly migrate: string };
}

/**
 * The composer: the Box of the scenario above, the band of an assistant when a box is filled, the scenario below with
 * a mark per line and the button that writes it into the feature. The page keeps the text; the extension asks the
 * server what it reads at each edit.
 */
export function composerPage(options: ComposerPageOptions, texts: ComposerTexts): string {
  const { cspSource, codiconsHref, nonce } = options;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; font-src ${cspSource}; style-src ${cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<link rel="stylesheet" href="${codiconsHref}">
<style>
  :root { color-scheme: light dark; --line: var(--vscode-panel-border, rgba(128,128,128,.35)); --muted: var(--vscode-descriptionForeground); --accent: var(--vscode-focusBorder, #3794ff);
    --warn: var(--vscode-editorWarning-foreground, #d29922); --ok: var(--vscode-testing-iconPassed, #3fb950); --ko: var(--vscode-testing-iconFailed, #f85149);
    --card: var(--vscode-editorWidget-background, var(--vscode-editor-background)); }
  a { color: var(--vscode-textLink-foreground); text-decoration: none; cursor: pointer; } a:hover { text-decoration: underline; }${LOADING_STYLES}
  html, body { height: 100%; }
  body { margin: 0; display: flex; flex-direction: column; font-family: var(--vscode-font-family); font-size: var(--vscode-font-size); color: var(--vscode-foreground); background: var(--vscode-editor-background); }
  header { padding: 12px 20px 0; }
  header h1 { font-size: 1.15em; margin: 0; word-break: break-word; }
  header p { margin: 2px 0 0; color: var(--muted); }
  .box { flex: 1 1 auto; min-height: 40vh; overflow: auto; padding: 0 0 8px; }
  body.editing .box { flex: 1 1 0; min-height: 22vh; }
${BOX_STYLES}
  .viewport { margin: 8px 20px 0; padding: 24px 16px; }
  .card, .trigger { width: 190px; min-height: 0; padding: 10px 8px; cursor: pointer; }
  .trigger { width: auto; max-width: 220px; }
  .card-name { font-family: var(--vscode-editor-font-family); font-weight: normal; font-size: .82em; }
  .card.undefined, .core.undefined { border-style: dashed; }
  .card.undefined .card-icon, .core.undefined .core-kind { color: var(--muted); }
  .card.ambiguous { border: 1px dashed var(--warn); } .card.ambiguous .card-icon { color: var(--warn); }
  .card.plain, .card.background, .trigger.background { opacity: .65; }
  .card-links { display: flex; gap: 10px; justify-content: center; margin-top: 4px; font-size: .8em; }
  .notice { margin-top: 4px; font-size: .78em; color: var(--warn); }
  .core { min-width: 260px; max-width: 320px; padding: 18px 22px; box-shadow: 0 0 0 6px color-mix(in srgb, var(--accent) 14%, transparent); }
  .core-name { font-size: 1.2em; }
  .core-route { font-family: var(--vscode-editor-font-family); font-size: .78em; color: var(--muted); margin-top: 4px; }
  .core .card-links { margin-top: 8px; }
  [data-step] { cursor: pointer; }
  .box-hint { text-align: center; color: var(--muted); font-size: .85em; margin: 2px 0 6px; }
  .current { outline: 2px solid var(--accent); outline-offset: 3px; }
  .band { flex: 0 0 auto; height: 45%; box-sizing: border-box; overflow: auto; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 10px 20px; }
  .band .trail { margin: 0 0 10px; }
  .band-body { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; align-items: start; }
  .band .list { max-height: 24vh; }
  .band .footer { margin: 10px 0 0; }
  .band .preview { position: sticky; top: 0; max-height: calc(45vh - 40px); overflow: auto; }
  .band .footer { position: sticky; bottom: -10px; padding: 8px 0 10px; background: var(--vscode-editor-background); }
  @media (max-width: 700px) { .band-body { grid-template-columns: minmax(0, 1fr); } }
  .input { flex: 0 0 auto; padding: 10px 20px 14px; }
  .fold { display: flex; align-items: center; gap: 4px; margin: 0 0 4px; padding: 0; border: 0; background: none; cursor: pointer; color: var(--muted); font: inherit; font-size: .85em; text-transform: uppercase; letter-spacing: .04em; }
  .fold:focus-visible { outline: 1px solid var(--accent); }
  body.scenario-folded .editor { display: none; }
  body.scenario-folded #fold-scenario .codicon, .observed.folded .observed-heading .codicon { transform: rotate(-90deg); }
  .card, .trigger, .core { position: relative; }
  .card-done { position: absolute; top: 6px; right: 6px; font-size: 14px; color: var(--vscode-testing-iconPassed, #73c991); }
  .input { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 14px; align-items: start; }
  .write { margin: 8px 0 0; display: flex; justify-content: flex-end; }
  .tasks { width: 300px; max-height: 40vh; overflow: auto; }
  .tasks h3 { margin: 0 0 6px; color: var(--muted); font-size: .85em; text-transform: uppercase; letter-spacing: .04em; font-weight: normal; }
  .tasks button { display: block; width: 100%; text-align: left; margin: 0 0 6px; padding: 6px 8px; border: 1px solid var(--line); border-radius: 4px; background: transparent; color: var(--vscode-foreground); font: inherit; cursor: pointer; }
  .tasks button:hover { border-color: var(--accent); }
  .tasks .task-step { display: block; color: var(--muted); font-size: .85em; font-family: var(--vscode-editor-font-family); }
  @media (max-width: 700px) { .input { grid-template-columns: minmax(0, 1fr); } .tasks { width: auto; } }
  .editor { display: flex; align-items: flex-start; }
  .gutter { flex: 0 0 20px; box-sizing: border-box; overflow: hidden; padding: 9px 0; font-size: var(--vscode-editor-font-size); line-height: 1.5; text-align: center; }
  .gutter div { height: 1.5em; }
  .gutter .codicon { font-size: inherit; line-height: inherit; }
  .gutter .done { color: var(--vscode-testing-iconPassed, #73c991); } .gutter .partial, .card-done.partial { color: var(--warn); } .gutter .fill, .gutter .migrate { color: var(--muted); }
  #scenario { white-space: pre; overflow-x: auto; }
  #scenario { box-sizing: border-box; width: 100%; min-height: 6em; max-height: 22vh; resize: none; overflow-y: auto; padding: 8px 10px; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); line-height: 1.5;
    color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--line)); border-radius: 4px; }
  #scenario:focus { outline: 1px solid var(--accent); }
${WALK_STYLES}
${OBSERVED_STYLES}
${USE_CASE_MODAL_STYLES}
  body.editing .observed { display: none; }
</style>
</head>
<body>
<header><h1 id="title"></h1><p>${escapeHtml(texts.lead)}</p></header>
<main class="box" id="box">${loadingIndicator(texts.loading)}</main>
<section class="observed" id="observed" hidden></section>
<div class="modal" id="use-case-modal" role="dialog" aria-modal="true" aria-labelledby="use-case-question" hidden></div>
<section class="band" id="band" hidden>
  <div class="trail" id="trail"></div>
  <div class="band-body">
    <div class="walk-card" id="card"></div>
    <div class="preview" id="preview" hidden><h3 id="previewTitle"></h3><p class="file" id="file"></p><pre id="code"></pre></div>
  </div>
  <div class="footer">
    <button type="button" class="action" id="back"></button>
    <span class="spacer"></span>
    <button type="button" class="action" id="cancel"></button>
    <button type="button" class="action primary" id="next" hidden></button>
  </div>
</section>
<section class="input">
  <div class="input-main">
  <button type="button" class="fold" id="fold-scenario" aria-expanded="true"><i class="codicon codicon-chevron-down"></i>${escapeHtml(texts.scenario)}</button>
  <div class="editor"><div class="gutter" id="gutter" aria-hidden="true"></div><textarea id="scenario" wrap="off" spellcheck="false"></textarea></div>
  <div class="write"><button type="button" class="action primary" id="write"></button></div>
  </div>
  <aside class="tasks" id="tasks" hidden><h3>${escapeHtml(texts.leftToWrite)}</h3><div id="task-list"></div></aside>
</section>
<script nonce="${nonce}">
  const texts = ${JSON.stringify(texts)};
  const vscode = acquireVsCodeApi();
  const post = (message) => vscode.postMessage(message);
${WALK_SCRIPT}
${BOX_WIRES_SCRIPT}
  const box = document.getElementById('box');
  const band = document.getElementById('band');
  const scenario = document.getElementById('scenario');
  const titleElement = document.getElementById('title');
  const gutter = document.getElementById('gutter');
  const write = document.getElementById('write');
  const MARKS = { done: ['pass-filled', texts.marks.done], partial: ['edit', texts.marks.partial], fill: ['circle-large-outline', texts.marks.fill], migrate: ['sync', texts.marks.migrate] };
  let marks = [];
  // One row per line of the scenario, kept level with it as it scrolls: a mark beside another line would lie.
  const drawGutter = () => {
    const byLine = new Map(marks.map((entry) => [entry.line, entry.mark]));
    gutter.replaceChildren(...scenario.value.split('\\n').map((_, index) => {
      const mark = byLine.get(index);
      const row = document.createElement('div');
      if (mark) { const [name, title] = MARKS[mark]; row.className = mark; row.title = title; row.innerHTML = '<i class="codicon codicon-' + name + '"></i>'; }
      return row;
    }));
    gutter.scrollTop = scenario.scrollTop;
  };
  scenario.addEventListener('scroll', () => { gutter.scrollTop = scenario.scrollTop; });
  const tasks = document.getElementById('tasks');
  const drawTasks = (list) => {
    tasks.hidden = list.length === 0;
    document.getElementById('task-list').replaceChildren(...list.map((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = texts.writeNow;
      button.append(entry.text);
      const step = document.createElement('span');
      step.className = 'task-step';
      step.textContent = entry.step;
      button.append(step);
      button.onclick = () => post({ type: 'task', index });
      return button;
    }));
  };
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
  let steps = [];
  let filling = undefined;
  let pendingEdit = undefined;

  // The scenario shows whole, up to its share of the page: a cut-off scenario hides the steps the boxes stand for.
  const fitScenario = () => {
    scenario.style.height = 'auto';
    scenario.style.height = scenario.scrollHeight + 2 + 'px';
    gutter.style.height = scenario.offsetHeight + 'px';
  };
  window.addEventListener('resize', fitScenario);

  const caretLine = () => scenario.value.slice(0, scenario.selectionStart).split('\\n').length - 1;

  const selectLine = (line) => {
    const lines = scenario.value.split('\\n');
    const index = line;
    if (index < 0 || index >= lines.length) return;
    const start = lines.slice(0, index).reduce((length, text) => length + text.length + 1, 0);
    scenario.focus();
    scenario.setSelectionRange(start, start + lines[index].length);
    markCurrent();
  };

  const markCurrent = () => {
    const line = filling ?? caretLine();
    for (const node of box.querySelectorAll('[data-step]')) {
      const step = steps[Number(node.dataset.step)];
      node.classList.toggle('current', step !== undefined && !step.fromBackground && step.line === line);
    }
  };

  // The Box shrinks while a box is filled: the one filled must stay in sight.
  const revealFilled = () => box.querySelector('.current')?.scrollIntoView({ block: 'nearest' });

  box.addEventListener('click', (event) => {
    const detach = event.target.closest('[data-detach]');
    if (detach) { post({ type: 'unassign', item: detach.dataset.detach }); return; }
    const fill = event.target.closest('[data-fill]');
    const code = event.target.closest('[data-command]');
    const present = event.target.closest('[data-present]');
    if (fill || code || present) event.preventDefault();
    if (present) { post({ type: 'present', step: Number(present.dataset.present) }); return; }
    if (code) { post({ type: 'command', index: Number(code.dataset.command) }); return; }
    if (fill) { post({ type: 'fill', step: Number(fill.dataset.fill) }); return; }
    const card = event.target.closest('[data-step]');
    const step = card === null ? undefined : steps[Number(card.dataset.step)];
    if (step !== undefined && !step.fromBackground) selectLine(step.line);
  });

  write.addEventListener('click', () => post({ type: 'write' }));

  const observed = document.getElementById('observed');
  const showObserved = (html) => { observed.innerHTML = html; observed.hidden = html === ''; };
  // The use case is asked first while the When plays none: the run is the feature under test, not the scenario.
  // The list waits for the field to be clicked, so the dialog opens small over the Box it is about.
  const useCaseModal = document.getElementById('use-case-modal');
  let chosen = undefined;
  let askedUseCaseOf = undefined;
  const chosenUseCase = () => chosen !== undefined ? { existing: chosen } : { described: document.getElementById('new-use-case').value.trim() };
  const closeUseCaseModal = () => { useCaseModal.hidden = true; };
  const USE_CASES_SHOWN = 6;
  const useCaseInput = () => document.getElementById('new-use-case');
  const useCaseList = () => document.getElementById('use-cases');
  const useCaseOptions = () => [...useCaseModal.querySelectorAll('[data-use-case]')];
  const shownOptions = () => useCaseOptions().filter((option) => !option.hidden);
  const activeOption = () => shownOptions().find((option) => option.classList.contains('active'));
  const refreshUseCases = () => {
    const text = useCaseInput().value.trim().toLowerCase();
    const words = text.split(/\\s+/);
    const matching = useCaseOptions().filter((option) => {
      const searched = (option.textContent || '').toLowerCase();
      return text === '' ? option.dataset.inDomain === 'true' : words.every((word) => searched.includes(word));
    });
    const shown = matching.slice(0, USE_CASES_SHOWN);
    useCaseOptions().forEach((option) => {
      option.hidden = !shown.includes(option);
      option.classList.remove('active');
      option.classList.toggle('chosen', option.dataset.useCase === chosen);
    });
    const more = document.getElementById('use-case-more');
    more.textContent = more.dataset.text.replace('{count}', String(matching.length - shown.length));
    more.hidden = matching.length <= shown.length;
    document.getElementById('use-case-new').hidden = text === '' || chosen !== undefined;
    document.getElementById('start-observation').disabled = text === '' && chosen === undefined;
    return shown.length;
  };
  const showUseCases = () => { useCaseList().hidden = refreshUseCases() === 0; };
  const chooseUseCase = (option) => {
    chosen = option.dataset.useCase;
    useCaseInput().value = option.querySelector('span').textContent;
    refreshUseCases();
    useCaseList().hidden = true;
    useCaseInput().focus();
  };
  const moveActive = (step) => {
    if (useCaseList().hidden) showUseCases();
    const options = shownOptions();
    if (options.length === 0) return;
    const next = options[(options.indexOf(activeOption()) + step + options.length + (activeOption() === undefined && step < 0 ? 1 : 0)) % options.length];
    options.forEach((option) => option.classList.toggle('active', option === next));
    next.scrollIntoView({ block: 'nearest' });
  };
  useCaseModal.addEventListener('click', (event) => {
    const option = event.target.closest('[data-use-case]');
    if (option) chooseUseCase(option);
    if (event.target.closest('#not-now') || (event.target === useCaseModal && runTimer === undefined)) closeUseCaseModal();
    if (event.target.closest('#run-close')) closeUseCaseModal();
    if (event.target.closest('#start-observation')) { showRunView(); post(document.getElementById('new-use-case') === null ? { type: 'observe' } : { type: 'observe', useCase: chosenUseCase() }); }
  });
  useCaseModal.addEventListener('input', (event) => {
    if (event.target.id !== 'new-use-case') return;
    const text = useCaseInput().value.trim().toLowerCase();
    chosen = useCaseOptions().find((option) => option.querySelector('span').textContent.toLowerCase() === text)?.dataset.useCase;
    showUseCases();
  });
  useCaseModal.addEventListener('focusin', (event) => {
    if (event.target.id === 'new-use-case') showUseCases();
  });
  // An option takes the focus on its way to be clicked: leaving the field for it keeps the list open.
  useCaseModal.addEventListener('focusout', (event) => {
    if (event.target.id === 'new-use-case' && !(event.relatedTarget instanceof Element && event.relatedTarget.closest('#use-cases'))) useCaseList().hidden = true;
  });
  useCaseModal.addEventListener('keydown', (event) => {
    if (useCaseInput() !== null && event.target === useCaseInput()) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); moveActive(event.key === 'ArrowDown' ? 1 : -1); return; }
      if (event.key === 'Enter' && activeOption() !== undefined) { event.preventDefault(); chooseUseCase(activeOption()); return; }
      if (event.key === 'Escape' && !useCaseList().hidden) { event.stopPropagation(); useCaseList().hidden = true; return; }
    }
    if (event.key === 'Escape') { event.stopPropagation(); closeUseCaseModal(); }
    if (event.key === 'Enter' && !document.getElementById('start-observation').disabled) document.getElementById('start-observation').click();
  });
  // Once started, the dialog follows the run, then melts into the band its findings land in: the link is seen.
  let runTimer = undefined;
  const RUN_STEP_ICONS = { running: 'loading codicon-modifier-spin', passed: 'pass-filled', failed: 'error', skipped: 'circle-slash' };
  const showRunView = () => {
    if (document.getElementById('run-view') === null) return;
    document.getElementById('ask-view').hidden = true;
    document.getElementById('run-view').hidden = false;
    document.getElementById('run-steps').innerHTML = '';
    document.getElementById('run-failure').hidden = true;
    document.getElementById('run-close').hidden = true;
    useCaseModal.hidden = false;
    const started = Date.now();
    clearInterval(runTimer);
    const tick = () => { document.getElementById('run-elapsed').textContent = Math.round((Date.now() - started) / 1000) + ' s'; };
    tick();
    runTimer = setInterval(tick, 1000);
  };
  const showRunStep = (step) => {
    const steps = document.getElementById('run-steps');
    let row = steps.querySelector('[data-run-step="' + step.index + '"]');
    if (row === null) {
      row = document.createElement('li');
      row.dataset.runStep = String(step.index);
      steps.appendChild(row);
    }
    row.className = step.status;
    const icon = document.createElement('i');
    icon.className = 'codicon codicon-' + (RUN_STEP_ICONS[step.status] || 'circle-large-outline');
    const text = document.createElement('span');
    text.className = 'run-step-text';
    text.textContent = step.text;
    if (step.message !== undefined) {
      const message = document.createElement('span');
      message.className = 'run-step-message';
      message.textContent = step.message;
      text.appendChild(message);
    }
    const time = document.createElement('span');
    time.className = 'run-step-time';
    time.textContent = step.durationMs === undefined ? '' : (step.durationMs / 1000).toFixed(1) + ' s';
    row.replaceChildren(icon, text, time);
    row.scrollIntoView({ block: 'nearest' });
  };
  const followRun = (event) => {
    if (document.getElementById('run-view') === null) return;
    if (event.kind === 'environment') document.getElementById('run-environment').textContent = event.message;
    if (event.kind === 'step') showRunStep(event);
  };
  const showRunFailure = (end) => {
    document.getElementById('run-cause').textContent = end.cause || '';
    document.getElementById('run-action').textContent = end.action || '';
    document.getElementById('run-details').textContent = (end.details || []).join('\\n');
    document.getElementById('run-details').hidden = (end.details || []).length === 0;
    document.getElementById('run-failure').hidden = false;
    document.getElementById('run-close').hidden = false;
  };
  const meltIntoBand = () => {
    const card = useCaseModal.querySelector('.modal-card');
    const from = card.getBoundingClientRect();
    const to = observed.getBoundingClientRect();
    const shift = 'translate(' + (to.left + to.width / 2 - (from.left + from.width / 2)) + 'px, ' + (to.top + to.height / 2 - (from.top + from.height / 2)) + 'px)';
    card.classList.add('melting');
    useCaseModal.classList.add('melting');
    card.style.transform = shift + ' scale(' + Math.max(0.05, to.width / from.width) + ', 0.05)';
    card.style.opacity = '0';
    setTimeout(() => {
      closeUseCaseModal();
      card.classList.remove('melting');
      useCaseModal.classList.remove('melting');
      card.style.transform = '';
      card.style.opacity = '';
      observed.classList.add('arrived');
      setTimeout(() => observed.classList.remove('arrived'), 900);
    }, 620);
  };
  const endRun = (end) => {
    clearInterval(runTimer);
    runTimer = undefined;
    if (document.getElementById('run-view') === null || useCaseModal.hidden) return;
    if (end.ok) meltIntoBand(); else showRunFailure(end);
  };
  const openUseCaseModal = () => {
    chosen = undefined;
    if (document.getElementById('run-view') !== null) {
      document.getElementById('ask-view').hidden = false;
      document.getElementById('run-view').hidden = true;
    }
    if (useCaseInput() !== null) {
      useCaseInput().value = '';
      document.getElementById('use-cases').hidden = true;
      refreshUseCases();
    }
    useCaseModal.hidden = false;
  };
  observed.addEventListener('click', (event) => {
    if (event.target.closest('[data-observe]')) { if (useCaseModal.innerHTML !== '') openUseCaseModal(); else post({ type: 'observe' }); }
    if (event.target.closest('.observed-heading')) observed.classList.toggle('folded');
  });
  const foldScenario = document.getElementById('fold-scenario');
  foldScenario.addEventListener('click', () => {
    const folded = document.body.classList.toggle('scenario-folded');
    foldScenario.setAttribute('aria-expanded', String(!folded));
  });

  // An item goes on a Then of the scenario, or back on the band: what it touched is the server's to place again.
  let dragged = undefined;
  const clearOver = () => document.querySelectorAll('.drop-over').forEach((node) => node.classList.remove('drop-over'));
  // A step that refuses a drop keeps it from its column: the closest that says anything is the one heard.
  const dropTargetOf = (event) => {
    const found = event.target instanceof Element ? event.target.closest('[data-no-drop], [data-drop], [data-drop-new], [data-unassign]') : null;
    return found === null || found.dataset.noDrop !== undefined ? null : found;
  };
  document.addEventListener('dragstart', (event) => {
    const item = event.target instanceof Element ? event.target.closest('[data-item]') : null;
    if (!item) return;
    dragged = { id: item.dataset.item, phrase: item.dataset.phrase, givenPhrase: item.dataset.givenPhrase };
    item.classList.add('dragging');
    event.dataTransfer.setData('text/plain', item.dataset.item);
    event.dataTransfer.effectAllowed = 'move';
  });
  document.addEventListener('dragend', () => {
    document.querySelectorAll('.dragging').forEach((node) => node.classList.remove('dragging'));
    dragged = undefined;
    clearOver();
  });
  document.addEventListener('dragover', (event) => {
    const target = dropTargetOf(event);
    clearOver();
    if (!target || dragged === undefined) return;
    event.preventDefault();
    target.classList.add('drop-over');
  });
  document.addEventListener('drop', (event) => {
    const target = dropTargetOf(event);
    clearOver();
    if (!target || dragged === undefined) return;
    event.preventDefault();
    if (target.dataset.drop !== undefined) post({ type: 'assign', item: dragged.id, line: Number(target.dataset.drop) });
    else if (target.dataset.dropNew !== undefined) {
      // What is being typed reaches the extension first: the new step goes among it.
      if (pendingEdit !== undefined) { clearTimeout(pendingEdit); pendingEdit = undefined; post({ type: 'edit', text: scenario.value }); }
      post({ type: 'newStep', item: dragged.id, keyword: target.dataset.dropNew, phrase: target.dataset.dropNew === 'Given' ? dragged.givenPhrase : dragged.phrase });
    }
    else post({ type: 'unassign', item: dragged.id });
    dragged = undefined;
  });

  const closeBand = () => {
    filling = undefined;
    band.hidden = true;
    document.body.classList.remove('editing');
    markCurrent();
  };

  scenario.addEventListener('input', () => {
    fitScenario();
    drawGutter();
    clearTimeout(pendingEdit);
    pendingEdit = setTimeout(() => { pendingEdit = undefined; post({ type: 'edit', text: scenario.value }); }, 150);
  });
  for (const event of ['keyup', 'click', 'select']) scenario.addEventListener(event, markCurrent);

  window.addEventListener('message', (event) => {
    const message = event.data;
    if (message.type === 'scenario') {
      // What the author is typing wins over an echo of it.
      if (pendingEdit === undefined && scenario.value !== message.text) {
        const caret = scenario.selectionStart;
        scenario.value = message.text;
        scenario.setSelectionRange(caret, caret);
        fitScenario();
      }
    }
    if (message.type === 'runStarted') showRunView();
    if (message.type === 'runEvent') followRun(message.event);
    if (message.type === 'runEnded') endRun(message);
    if (message.type === 'composed') {
      titleElement.textContent = message.title === '' ? texts.newScenario : message.title;
      box.innerHTML = message.html;
      observed.innerHTML = message.observed;
      observed.hidden = message.observed === '';
      if (useCaseModal.hidden) useCaseModal.innerHTML = message.useCaseModal;
      if (message.useCaseModal !== '' && askedUseCaseOf !== message.title) { askedUseCaseOf = message.title; openUseCaseModal(); }
      steps = message.steps;
      write.textContent = message.write;
      marks = steps.filter((step) => step.mark !== undefined && !step.fromBackground).map((step) => ({ line: step.line, mark: step.mark }));
      drawGutter();
      drawTasks(message.tasks);
      redrawBox();
      markCurrent();
    }
    if (message.type === 'state') {
      filling = message.line ?? undefined;
      band.hidden = false;
      document.body.classList.add('editing');
      walk.show(message.state);
      markCurrent();
      revealFilled();
    }
    if (message.type === 'observed') showObserved(message.html);
    if (message.type === 'select') {
      document.body.classList.remove('scenario-folded');
      scenario.focus();
      scenario.setSelectionRange(message.start, message.end);
      markCurrent();
    }
    if (message.type === 'check') walk.checked(message);
    if (message.type === 'closeBand') closeBand();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !band.hidden) walk.cancel();
  });
  document.getElementById('cancel').addEventListener('click', () => walk.cancel());
  post({ type: 'ready', screenWidth: window.screen.availWidth });
</script>
</body>
</html>`;
}
