import { describe, expect, it } from 'vitest';

import { composerPage, type ComposerTexts } from '../../src/views/composer-page';
import { loadingIndicator } from '../../src/views/loading-html';

const texts: ComposerTexts = { lead: 'Each step becomes a box as you type.', scenario: 'Scenario', leftToWrite: 'Left to write', newScenario: 'New scenario', writeNow: 'Write it now', loading: 'Drawing the Box…', marks: { done: 'Done', partial: 'Left to write', fill: 'To fill', migrate: 'To migrate' } };
const page = composerPage({ cspSource: 'vscode-resource:', codiconsHref: 'codicon.css', nonce: 'n0nce' }, texts);
const script = /<script nonce="n0nce">([\s\S]*)<\/script>/.exec(page)![1]!;

describe('the page of the composer', () => {
  it('runs only its own script, which compiles', () => {
    expect(page).toContain("script-src 'nonce-n0nce'");
    expect(() => new Function('acquireVsCodeApi', 'document', 'window', 'ResizeObserver', script)).not.toThrow();
  });

  it('stacks the Box, the band of an assistant, hidden until a box is filled, and the scenario with its button to write it', () => {
    expect(page.indexOf('id="box"')).toBeLessThan(page.indexOf('id="band"'));
    expect(page.indexOf('id="band"')).toBeLessThan(page.indexOf('id="scenario"'));
    expect(page).toContain('<section class="band" id="band" hidden>');
    expect(page).toContain('<button type="button" class="action primary" id="write"></button>');
  });

  it('shows a spinner where the Box goes until the server drew it', () => {
    expect(page).toContain(`<main class="box" id="box">${loadingIndicator('Drawing the Box…')}</main>`);
  });

  it('sends each edit, each box to fill or name to present, each link and task, and the write', () => {
    expect(script).toContain("post({ type: 'edit', text: scenario.value })");
    expect(script).toContain("post({ type: 'fill', step: Number(fill.dataset.fill) })");
    expect(script).toContain("post({ type: 'present', step: Number(present.dataset.present) })");
    expect(script).toContain("post({ type: 'command', index: Number(code.dataset.command) })");
    expect(script).toContain("post({ type: 'task', index })");
    expect(script).toContain("post({ type: 'write' })");
    expect(script).toContain("post({ type: 'ready', screenWidth: window.screen.availWidth })");
  });

  it('draws the Box the extension sends, its wires drawn again each time, the button named by the server', () => {
    expect(script).toContain('box.innerHTML = message.html');
    expect(script).toContain('redrawBox()');
    expect(script).toContain('write.textContent = message.write');
  });

  it('walks the band as the page of an assistant does', () => {
    expect(script).toContain('createWalk(');
    expect(script).toContain("if (message.type === 'state')");
  });

  it('says its own words in the language given', () => {
    expect(page).toContain('<p>Each step becomes a box as you type.</p>');
    expect(script).toContain('"newScenario":"New scenario"');
  });

  it('keeps a band for what a run observed between the Box and the scenario, apart from the band of an assistant', () => {
    expect(page.indexOf('id="box"')).toBeLessThan(page.indexOf('id="observed"'));
    expect(page.indexOf('id="observed"')).toBeLessThan(page.indexOf('id="band"'));
    expect(page).toContain('<section class="observed" id="observed" hidden></section>');
    expect(script).toContain("observed.innerHTML = message.observed");
  });

  it('asks to run the scenario observed when its button is clicked', () => {
    expect(script).toContain("post({ type: 'observe' })");
  });

  it('sends an item dropped on a Then with the Then’s line, and an item dropped back on the band to take it off', () => {
    expect(script).toContain("event.dataTransfer.setData('text/plain', item.dataset.item)");
    expect(script).toContain("post({ type: 'assign', item: dragged.id, line: Number(target.dataset.drop) })");
    expect(script).toContain("post({ type: 'unassign', item: dragged.id })");
  });

  it('marks the Then an item is dragged over', () => {
    expect(script).toContain("classList.add('drop-over')");
    expect(page).toContain('.drop-over');
  });

  it('keeps the Box a share of the page whatever the scenario and the band hold, each scrolling within its own share', () => {
    expect(page).toMatch(/\.box \{[^}]*min-height: 40vh/);
    expect(page).toMatch(/\.observed \{[^}]*max-height: 22vh/);
    expect(page).toMatch(/#scenario \{[^}]*max-height: 22vh/);
  });

  it('folds the scenario from its heading, its button to write it still in sight', () => {
    expect(page).toContain('<button type="button" class="fold" id="fold-scenario" aria-expanded="true">');
    expect(script).toContain("document.body.classList.toggle('scenario-folded')");
    expect(page).toContain('body.scenario-folded .editor { display: none; }');
  });

  it('folds the band of what the run observed from its heading, folded still when the server draws it again', () => {
    expect(script).toContain("observed.classList.toggle('folded')");
    expect(page).toContain('.observed.folded .observed-groups');
  });

  it('keeps the gutter of marks as tall as the scenario it stands beside: one row per line would stretch the page past it', () => {
    expect(page).toContain('.editor { display: flex; align-items: flex-start; }');
    expect(script).toContain("gutter.style.height = scenario.offsetHeight + 'px'");
  });

  it('asks a new Then for an item dropped on the Then column, flushing what is being typed first, and selects the phrase the extension wrote', () => {
    expect(script).toContain('target.dataset.dropNew !== undefined');
    expect(script).toContain("post({ type: 'newStep', item: dragged.id, keyword: target.dataset.dropNew, phrase: target.dataset.dropNew === 'Given' ? dragged.givenPhrase : dragged.phrase })");
    expect(script).toContain("if (message.type === 'select')");
  });

  it('asks which use case the scenario tests before it is observed, in a dialog over the Box, when the server offers some', () => {
    expect(page).toContain('<div class="modal" id="use-case-modal" role="dialog" aria-modal="true" aria-labelledby="use-case-question" hidden></div>');
    expect(script).toContain("useCaseModal.innerHTML = message.useCaseModal");
  });

  it('filters the use cases offered as the author types, a few at a time, those of the domain alone while nothing is typed, and takes no focus', () => {
    expect(script).toContain('const USE_CASES_SHOWN = 6');
    expect(script).toContain("text === '' ? option.dataset.inDomain === 'true' : words.every((word) => searched.includes(word))");
    expect(script).not.toContain("getElementById('new-use-case').focus()");
    expect(script).toContain("useCaseModal.addEventListener('focusin'");
    expect(script).toContain("if (event.target.id === 'new-use-case') showUseCases();");
  });

  it('detaches an item from its box by its link', () => {
    expect(script).toContain("const detach = event.target.closest('[data-detach]');");
    expect(script).toContain("if (detach) { post({ type: 'unassign', item: detach.dataset.detach }); return; }");
  });

  it('walks the use cases offered with the arrows, takes the one lit by Enter, and closes the list before the dialog on Escape', () => {
    expect(script).toContain("if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); moveActive(event.key === 'ArrowDown' ? 1 : -1); return; }");
    expect(script).toContain("if (event.key === 'Enter' && activeOption() !== undefined) { event.preventDefault(); chooseUseCase(activeOption()); return; }");
    expect(script).toContain("if (event.key === 'Escape' && !useCaseList().hidden) { event.stopPropagation(); useCaseList().hidden = true; return; }");
  });

  it('closes the list once a use case is taken, or the field left', () => {
    expect(script).toContain("useCaseList().hidden = true;");
    expect(script).toContain("useCaseModal.addEventListener('focusout'");
  });

  it('takes no drop on a step that refuses one, though its column takes them', () => {
    expect(script).toContain("closest('[data-no-drop], [data-drop], [data-drop-new], [data-unassign]')");
    expect(script).toContain("return found === null || found.dataset.noDrop !== undefined ? null : found;");
  });

  it('keeps the dialog open once the observation starts, showing the run instead of the question', () => {
    expect(script).toContain("if (event.target.closest('#start-observation')) { showRunView(); post(");
    expect(script).toContain("if (message.type === 'runStarted') showRunView();");
  });

  it('follows the run: what it does with its environment, each step as it begins and ends', () => {
    expect(script).toContain("if (message.type === 'runEvent') followRun(message.event);");
    expect(script).toContain("if (event.kind === 'environment') document.getElementById('run-environment').textContent = event.message;");
    expect(script).toContain("if (event.kind === 'step') showRunStep(event);");
  });

  it('melts into the band of what the act touched once the run went well, and keeps why it failed until closed', () => {
    expect(script).toContain("if (message.type === 'runEnded') endRun(message);");
    expect(script).toContain('if (end.ok) meltIntoBand(); else showRunFailure(end);');
    expect(script).toContain('const to = observed.getBoundingClientRect();');
    expect(script).toContain("if (event.target.closest('#run-close')) closeUseCaseModal();");
  });

  it('keeps the Box readable behind the dialog, under a light veil', () => {
    expect(page).toMatch(/\.modal \{[^}]*background: rgba\(0,0,0,\.15\)/);
  });

  it('starts the observation with the use case chosen only when it asked for one', () => {
    expect(script).toContain("post(document.getElementById('new-use-case') === null ? { type: 'observe' } : { type: 'observe', useCase: chosenUseCase() })");
  });

  it('opens the dialog of the use case by itself the first time a scenario is offered to be observed, the button opening it again', () => {
    expect(script).toContain('if (message.useCaseModal !== \'\' && askedUseCaseOf !== message.title) { askedUseCaseOf = message.title; openUseCaseModal(); }');
  });
});
