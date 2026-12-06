import { describe, expect, it } from 'vitest';

import { intentionCodicon } from '../../src/views/view-html';
import { wizardPage } from '../../src/views/wizard-page';

const page = wizardPage({ cspSource: 'vscode-resource:', codiconsHref: 'codicon.css', nonce: 'n0nce' });
const script = /<script nonce="n0nce">([\s\S]*)<\/script>/.exec(page)![1]!;

describe('the page of an assistant', () => {
  it('runs only its own script, which compiles', () => {
    expect(page).toContain("script-src 'nonce-n0nce'");
    expect(() => new Function('acquireVsCodeApi', 'document', 'window', script)).not.toThrow();
  });

  it('names what it creates and from what, as the server says', () => {
    expect(script).toContain("document.getElementById('title').textContent = state.title");
    expect(script).toContain("document.getElementById('subject').textContent = state.subject");
  });

  it('asks the extension for the state once loaded, and lets the keyboard choose, go back and cancel', () => {
    expect(script).toContain("post({ type: 'ready' })");
    expect(script).toContain("event.key === 'ArrowDown'");
    expect(script).toContain("event.key === 'Backspace' && filter.value === ''");
    expect(script).toContain("event.key === 'Escape'");
  });

  it('sends each answer, each text to check and the finish as the server walks them', () => {
    expect(script).toContain("post({ type: 'answer', step: state.step.id, value })");
    expect(script).toContain("post({ type: 'check', step: step.id, value: input.value })");
    expect(script).toContain("post({ type: 'finish' })");
  });

  it('filters a list by the chips of its step, beside the text typed', () => {
    expect(script).toContain('step.filters');
    expect(script).toContain('option.tags');
  });

  it('offers the filter only for a list long enough to search, the keyboard choosing from the list otherwise', () => {
    expect(script).toContain('const searchable = (step.filters ?? []).length > 0 || optionCount(step) >= SEARCHABLE_FROM');
    expect(script).toContain('const keys = searchable ? filter : list');
    expect(script).toContain("keys.addEventListener('keydown'");
    expect(script).toContain('keys.focus()');
  });

  it('lists at the end each file finishing writes, created or modified, with what it brings, each opening its code to be written', () => {
    expect(script).toContain("element('h3', {}, labels.files)");
    expect(script).toContain("icon(file.created ? 'diff-added' : 'diff-modified')");
    expect(script).toContain("element('span', { class: 'why' }, file.why)");
    expect(script).toContain("post({ type: 'showFile', file, title: file.path + ' (' + status(file) + ')' })");
  });

  it('draws no icon beside options when none of the list is suggested or marked', () => {
    expect(script).toContain('const marked = [...step.sections.flatMap((section) => section.options), ...(step.pinned ?? [])].some((option) => option.suggested || ICONS[option.intention] !== undefined)');
    expect(script).toContain("marked ? icon(option.suggested ? 'lightbulb' : ICONS[option.intention] ?? 'circle-small') : undefined");
    expect(page).toContain('.rows.bare { grid-template-columns: minmax(0, max-content) 1fr; }');
  });

  it('aligns the descriptions of a list in one column, each option taking the columns of its list', () => {
    expect(script).toContain("const rows = 'rows' + (marked ? '' : ' bare')");
    expect(script).toContain("element('div', { class: 'list ' + rows, id: 'options', role: 'listbox'");
    expect(script).toContain("option.description ? element('span', { class: 'description', id: said + '-description' }, option.description) : undefined,");
    expect(page).toContain('.rows { display: grid; grid-template-columns: 20px minmax(0, max-content) 1fr; column-gap: 8px; align-content: start; }');
    expect(page).toContain('.option { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid;');
    expect(page).toContain('.rows[hidden] { display: none; }');
  });

  it('lights up a moment the lines an answer brings to the preview, in the same file only', () => {
    expect(script).toContain('const added = addedLines(shown, state.preview)');
    expect(script).toContain("if (added.has(index)) lit.push(node);");
    expect(script).toContain("const light = () => lit.forEach((node) => { if (!node.classList.contains('pulse')) node.classList.add('added'); });");
    expect(page).toContain('@keyframes added {');
    expect(page).toContain('.line.added { animation: added 1.6s ease-out; }');
  });

  it('heads the preview with what it shows, as the server names it', () => {
    expect(script).toContain('previewTitle.textContent = state.preview.title');
    expect(script).not.toContain('labels.preview');
  });

  it('names each answer by its label alone, its description and its detail said apart, as a screen reader announces it', () => {
    expect(script).toContain("'aria-label': option.label, ...(describedBy ? { 'aria-describedby': describedBy } : {})");
    expect(script).toContain("element('span', { class: 'description', id: said + '-description' }, option.description)");
    expect(script).toContain("element('div', { class: 'detail', id: said + '-detail' }, option.detail)");
  });

  it('says of the option the step suggests that it is, which its bulb alone shows, once the library names it', () => {
    expect(script).toContain("option.suggested && labels.suggested ? element('span', { class: 'said-apart', id: said + '-suggested' }, labels.suggested) : undefined");
    expect(script).toContain("option.suggested && labels.suggested ? said + '-suggested' : ''");
  });

  it('keeps what it says apart within its option, lest the list scroll the page', () => {
    expect(page).toContain('cursor: pointer; position: relative; }');
  });

  it('keeps its icons out of what a screen reader announces', () => {
    expect(script).toContain("const icon = (name) => element('i', { class: 'codicon codicon-' + name, 'aria-hidden': 'true' });");
  });

  it('opens under an option that needs a value its field, checked as typed, the answer carrying the value', () => {
    expect(script).toContain('const choose = (option, node) => (option.input ? open(option, node) : answer(option.id, node, option.label))');
    expect(script).toContain("element('input', { class: 'field inline', type: 'text', spellcheck: 'false', placeholder: option.input.placeholder ?? '', 'aria-label': option.label })");
    expect(script).toContain("if (textOk) answer(option.id + ':' + field.value");
    expect(script).toContain("else if (event.key === 'Enter' && visible[active]) choose(visible[active], nodes()[active]);");
  });

  it('sends a ghost of the answer from where it was given to the line it wrote, then lights the line', () => {
    expect(script).toContain('const answer = (value, from, label) => {');
    expect(script).toContain("onclick: (event) => choose(option, event.currentTarget)");
    expect(script).toContain('answer(input.value, input, input.value)');
    expect(script).toContain("answer(option.id + ':' + field.value, field, field.value)");
    expect(script).toContain("element('div', { class: 'ghost' }, label)");
    expect(script).toContain('Math.min(700, Math.max(300,');
    expect(script).toContain("const quoted = [\"'\" + label + \"'\", '\"' + label + '\"'].map((form) => text.textContent.indexOf(form)).find((at) => at >= 0);");
    expect(page).toContain('.ghost {');
  });

  it('pulses where the ghost landed a few times, the word it wrote or else its line, still with reduced motion', () => {
    expect(script).toContain("spot.word.surroundContents(element('mark', { class: 'landed' }))");
    expect(script).toContain("else line.classList.add('pulse');");
    expect(page).toContain('animation: pulse .8s ease-in-out 3;');
    expect(page).toContain('@media (prefers-reduced-motion: reduce) { .line.added, .line mark.landed, .line.pulse { animation: none; } }');
  });

  it('lands on the line that holds the answer, not on an import the answer brought along', () => {
    expect(script).toContain('const target = lit.find((node) => node.textContent.includes(leaving.label)) ?? lit.find((node) => !/^\\s*import\\b/.test(node.textContent)) ?? lit[0];');
    expect(script).toContain('pulse(still ? landingOf(target, leaving.label) : await fly(leaving, target), target);');
  });

  it('sends the ghost as soon as a way to find is chosen, then follows the typing in the preview without lighting it', () => {
    expect(script).toContain("post({ type: 'check', step: step.id, value: option.id + ':' + field.value, preview: true })");
    expect(script).toContain('const open = (option, node) => {');
    expect(script).toContain("departing(node, option.input.value || option.label);");
    expect(script).toContain('if (message.preview) { state = { ...state, preview: message.preview }; drawPreview(true); }');
    expect(script).toContain('if (leaving === undefined || lit.length === 0) { if (!typing) light(); }');
  });

  it('offers under the field of an option examples of its value, each written in place of what was typed', () => {
    expect(script).toContain("...(option.input.chips ?? []).map((chip) => element('button', { type: 'button', class: 'chip', title: chip.title, onclick: () => {");
    expect(script).toContain('field.value = chip.label;');
  });

  it('asks before cancelling once answers were given, in the page, Escape and Keep going going back to the question', () => {
    expect(script).toContain("if (answersGiven(state) === 0) { leave({ type: 'cancel' }); return; }");
    expect(script).toContain("element('div', { class: 'confirm', role: 'alertdialog' }, element('span', {}, labels.discardAnswers)");
    expect(script).toContain("element('button', { type: 'button', class: 'action', onclick: () => leave({ type: 'cancel' }) }, labels.discard)");
    expect(script).toContain('if (confirming) { keepGoing(); return; }');
    expect(script).toContain("if (event.key === 'Escape') walk.cancel();");
    expect(script).toContain("document.getElementById('cancel').addEventListener('click', () => walk.cancel());");
  });

  // An answer the recap does not repeat is still an answer: Back, Backspace and Escape go back to it.
  it('goes back while an answer was given, a line of the recap or not', () => {
    const answersGiven = new Function(`return ${/const answersGiven = ([^;]+);/.exec(script)![1]}`)() as (state: unknown) => number;

    expect(answersGiven({ answered: 1, recap: { lines: [] } })).toBe(1);
    expect(answersGiven({ answered: 0, recap: { lines: [] } })).toBe(0);
    expect(answersGiven({ recap: { lines: [{ text: 'An answer', index: 0 }] } })).toBe(1);
    expect(script).toContain('back.disabled = answersGiven(state) === 0;');
    expect(script).toContain("event.key === 'Backspace' && filter.value === '' && answersGiven(state) > 0");
    expect(script.match(/state\.recap\.lines\.length/g)).toHaveLength(1);
  });

  it('says in the words of the state why a list is empty', () => {
    expect(script).toContain('step.sections.some((section) => section.options.length > 0) ? labels.nothingMatches : labels.nothingDeclared');
  });

  it('draws a line of the recap per answer, each going back to its question, then the part being walked', () => {
    expect(script).toContain("leave({ type: 'goto', index: line.index })");
    expect(script).toContain("element('div', { class: 'part' }, recap.heading)");
  });

  it('takes code in a box of several lines, answered by Cmd/Ctrl+Enter, with a way to leave it for later', () => {
    expect(script).toContain("element('textarea', { class: 'field code'");
    expect(script).toContain('event.metaKey || event.ctrlKey');
    expect(script).toContain("onclick: () => answer('') }, step.later)");
  });

  it('draws boxes to tick, ticked as the server proposes, each with its value and why it is not proposed, answered by Next with the ids ticked', () => {
    expect(script).toContain("if (step.kind === 'checks')");
    expect(script).toContain("element('input', { type: 'checkbox', id: 'check-' + index })");
    expect(script).toContain('box.checked = item.checked');
    expect(script).toContain("element('span', { class: 'check-detail' }, item.detail)");
    expect(script).toContain("element('span', { class: 'check-note' }, item.note)");
    expect(script).toContain('answer(JSON.stringify(ticked()))');
  });

  it('starts on the option the step suggests, marked by a bulb, the first one when none is', () => {
    expect(script).toContain("icon(option.suggested ? 'lightbulb' : ICONS[option.intention] ?? 'circle-small')");
    expect(script).toContain('active = step.startsUnchosen ? -1 : Math.max(0, visible.findIndex((option) => option.suggested));');
  });

  it('draws what a part declares on the way one level in, under the answer that opened it', () => {
    expect(script).toContain("class: line.depth === 1 ? 'nested' : ''");
    expect(page).toContain('.trail button.nested { padding-left: 16px; }');
  });

  it('warns above the code of a value of the step the check does not use, and says nothing else there', () => {
    expect(script).toContain("if (state.warnings) preview.insertBefore(element('div', { class: 'warnings' }, ...state.warnings.map((warning) => element('p', {}, icon('warning'), warning))), preview.firstChild);");
    expect(script).not.toContain('state.meaning');
    expect(page).toContain('.preview .warnings {');
  });

  it('draws the icon of an option from its intention', () => {
    expect(script).toContain(`"actorHuman":"person"`);
    expect(intentionCodicon('actorHuman')).toBe('person');
    expect(intentionCodicon('new')).toBe('add');
    expect(intentionCodicon(undefined)).toBe('circle-small');
  });
});
