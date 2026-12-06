import { INTENTION_CODICONS } from './view-html';

export const WALK_STYLES = `
  .trail { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; margin: 0 0 12px; }
  .trail button { border: none; padding: 1px 0; background: transparent; color: var(--vscode-foreground); font: inherit; text-align: left; cursor: pointer; }
  .trail button:hover { color: var(--vscode-textLink-foreground); text-decoration: underline; }
  .trail button.nested { padding-left: 16px; }
  .trail .part { margin-top: 6px; font-weight: 600; color: var(--accent); }
  .walk-card { border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; background: var(--vscode-editorWidget-background, var(--vscode-editor-background)); }
  h2 { font-size: 1.1em; margin: 0 0 6px; }
  .hint { margin: 0 0 10px; color: var(--muted); line-height: 1.5; }
  .example code { font-family: var(--vscode-editor-font-family); }
  textarea.field.code { resize: vertical; min-height: 5.5em; }
  input.field, textarea.field { box-sizing: border-box; width: 100%; padding: 6px 8px; margin: 0 0 8px; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size);
    color: var(--vscode-input-foreground); background: var(--vscode-input-background); border: 1px solid var(--vscode-input-border, var(--line)); border-radius: 4px; }
  input.field:focus { outline: 1px solid var(--accent); }
  .list { max-height: 46vh; overflow-y: auto; }
  .list:focus { outline: none; }
  .files { display: flex; flex-direction: column; gap: 2px; margin: 4px 0 12px; }
  .files .file { width: 100%; }
  .file { display: grid; grid-template-columns: auto 1fr auto; column-gap: 8px; align-items: baseline; text-align: left; padding: 6px 8px; border: 0; border-radius: 4px; background: transparent; color: var(--vscode-foreground); font: inherit; cursor: pointer; }
  .file:hover, .file:focus-visible { background: var(--vscode-list-hoverBackground); }
  .file .path { font-family: var(--vscode-editor-font-family); }
  .file .status { color: var(--vscode-descriptionForeground); font-size: .9em; }
  .file .why { grid-column: 2 / 4; color: var(--vscode-descriptionForeground); }
  .section { margin: 10px 0 4px; font-size: .85em; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
  .line { display: block; min-height: 1.2em; white-space: pre; }
  .line.added { animation: added 1.6s ease-out; }
  @keyframes added { from { background: var(--vscode-diffEditor-insertedLineBackground, rgba(80, 160, 80, .3)); } to { background: transparent; } }
  .line mark.landed { color: inherit; background: transparent; border-radius: 3px; animation: pulse .8s ease-in-out 3; }
  .line.pulse { animation: pulse .8s ease-in-out 3; }
  @keyframes pulse { 50% { background: var(--vscode-editor-findMatchHighlightBackground, rgba(234, 92, 0, .33)); } }
  @media (prefers-reduced-motion: reduce) { .line.added, .line mark.landed, .line.pulse { animation: none; } }
  @media (prefers-reduced-motion: reduce) { .line mark.landed, .line.pulse { background: var(--vscode-editor-findMatchHighlightBackground, rgba(234, 92, 0, .33)); } }
  .rows { display: grid; grid-template-columns: 20px minmax(0, max-content) 1fr; column-gap: 8px; align-content: start; }
  .rows.bare { grid-template-columns: minmax(0, max-content) 1fr; }
  .rows[hidden] { display: none; }
  .confirm { display: flex; align-items: center; gap: 8px; }
  .confirm span { color: var(--vscode-editorWarning-foreground); }
  .ghost { position: fixed; z-index: 10; pointer-events: none; padding: 2px 8px; border-radius: 4px; white-space: nowrap; font-family: var(--vscode-editor-font-family); font-size: .9em;
    background: var(--vscode-button-background); color: var(--vscode-button-foreground); box-shadow: 0 2px 8px rgba(0, 0, 0, .35); }
  .group { display: contents; }
  .group > .inline { grid-column: 1 / -1; padding: 0 8px 6px; }
  .rows:not(.bare) .group > .inline { padding-left: 36px; }
  .field.inline { margin: 2px 0; }
  .rows .section { grid-column: 1 / -1; }
  .option { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: baseline; padding: 5px 8px; border-radius: 4px; cursor: pointer; position: relative; }
  .option.active { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
  .option:hover:not(.active) { background: var(--vscode-list-hoverBackground); }
  .option .codicon { grid-column: 1; align-self: start; margin-top: 2px; }
  .option .label { grid-column: 2; }
  .option .description { grid-column: 3; padding-left: 8px; color: var(--muted); }
  .option.active .description, .option.active .detail { color: inherit; opacity: .85; }
  .option .detail { grid-column: 2 / -1; color: var(--muted); font-size: .9em; }
  .rows.bare .option .label { grid-column: 1; }
  .rows.bare .option .description { grid-column: 2; }
  .rows.bare .option .detail { grid-column: 1 / -1; }
  .empty { color: var(--muted); padding: 6px 8px; }
  .empty:empty { padding: 0; }
  .said-apart { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .pinned { border-top: 1px solid var(--line); margin-top: 6px; padding-top: 6px; }
  .chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 10px; }
  .chips > span { color: var(--muted); min-width: 56px; }
  .chip { border: 1px solid var(--line); border-radius: 999px; padding: 2px 10px; background: var(--vscode-badge-background); color: var(--vscode-badge-foreground); font: inherit; cursor: pointer; }
  .filters { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
  .filter { border: 1px solid var(--line); border-radius: 999px; padding: 1px 10px; background: transparent; color: var(--vscode-foreground); font: inherit; font-size: .9em; cursor: pointer; }
  .filter.on { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border-color: transparent; }
  .check { min-height: 1.4em; color: var(--vscode-editorWarning-foreground); }
  .check.ok { color: var(--vscode-testing-iconPassed, #3fb950); }
  .blocked { display: flex; gap: 8px; color: var(--vscode-editorWarning-foreground); }
  .ready { display: flex; gap: 8px; align-items: center; color: var(--vscode-testing-iconPassed, #3fb950); }
  .preview .file { color: var(--muted); font-family: var(--vscode-editor-font-family); font-size: .85em; margin: 0 0 4px; }
  .preview .warnings { margin: 0 0 12px; padding: 8px 12px; border-radius: 6px; border: 1px solid var(--vscode-editorWarning-foreground); }
  .preview .warnings p { display: flex; gap: 6px; margin: 0; color: var(--vscode-editorWarning-foreground); }
  .preview h3 { font-size: .85em; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); margin: 0 0 6px; font-weight: normal; }
  pre { margin: 0; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--line); background: var(--vscode-textCodeBlock-background, var(--vscode-editor-background));
    font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); white-space: pre-wrap; word-break: break-word; }
  .caret { display: inline-block; width: 2px; height: 1.1em; vertical-align: text-bottom; background: var(--accent); animation: blink 1s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .footer { display: flex; gap: 8px; justify-content: flex-end; margin: 16px 0 0; }
  .footer .spacer { flex: 1; }
  button.action { border: 0; border-radius: 2px; padding: 5px 14px; font: inherit; cursor: pointer; color: var(--vscode-button-secondaryForeground); background: var(--vscode-button-secondaryBackground); }
  button.primary { color: var(--vscode-button-foreground); background: var(--vscode-button-background); }
  button.action:disabled { opacity: .5; cursor: default; }
  .keys { color: var(--muted); font-size: .85em; margin: 8px 0 0; }
  .checks { display: flex; flex-direction: column; gap: 2px; max-height: 46vh; overflow-y: auto; }
  .check-row { display: grid; grid-template-columns: 20px minmax(0, max-content) 1fr; column-gap: 10px; align-items: baseline; padding: 4px 8px; border-radius: 4px; cursor: pointer; }
  .check-row:hover { background: var(--vscode-list-hoverBackground); }
  .check-row input { margin: 0; }
  .check-label { font-family: var(--vscode-editor-font-family); }
  .check-detail { font-family: var(--vscode-editor-font-family); color: var(--muted); overflow-wrap: anywhere; }
  .check-note { grid-column: 2 / 4; color: var(--muted); font-size: .9em; font-style: italic; }
`;

// A script, not a module: it defines `element`, `icon` and `createWalk(elements, post)` → `{ show, checked }` for the page.
export const WALK_SCRIPT = `
  const ICONS = ${JSON.stringify(INTENTION_CODICONS)};
  const element = (tag, attributes, ...children) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes ?? {})) {
      if (name === 'class') node.className = value; else if (name.startsWith('on')) node.addEventListener(name.slice(2), value); else node.setAttribute(name, value);
    }
    for (const child of children) if (child !== undefined && child !== null) node.append(child);
    return node;
  };
  const icon = (name) => element('i', { class: 'codicon codicon-' + name, 'aria-hidden': 'true' });

  const createWalk = ({ trail: trailElement, card, preview, file, code, back, next, cancel, previewTitle }, post) => {
    let state = { recap: { lines: [] }, step: undefined, preview: undefined, finished: false, labels: {} };
    let labels = {};
    let active = 0;
    let visible = [];
    let textOk = false;
    // A field checked once answered: the answer waits for the check its submission asked, dropped if typing goes on.
    let answerOnceChecked;
    // Checks answer in the order they are asked: only the last submission's says whether to answer.
    let checksAwaited = 0;
    const leave = (message) => { answerOnceChecked = undefined; post(message); };
    // Where an answer left from, measured as it leaves: by the time the server answers, the page has redrawn it away.
    let flight;
    const departing = (from, label) => {
      const box = from?.getBoundingClientRect();
      flight = box === undefined || !label ? undefined : { from: { left: box.left + Math.min(box.width, 160) / 2, top: box.top + box.height / 2 }, label: label.length > 40 ? label.slice(0, 38) + '…' : label };
    };
    const answer = (value, from, label) => {
      departing(from, label);
      post({ type: 'answer', step: state.step.id, value });
    };
    // On the word the answer wrote when the line holds it, else where the line's code starts.
    const landingOf = (line, label) => {
      const text = line.firstChild;
      if (!text) return { box: line.getBoundingClientRect() };
      // A value is written quoted, where a key of the same name is not: the quoted one is the answer's.
      const quoted = ["'" + label + "'", '"' + label + '"'].map((form) => text.textContent.indexOf(form)).find((at) => at >= 0);
      const found = quoted === undefined ? text.textContent.indexOf(label) : quoted + 1;
      const start = found >= 0 ? found : Math.max(0, text.textContent.search(/\\S/));
      const range = document.createRange();
      range.setStart(text, start);
      range.setEnd(text, Math.min(text.textContent.length, start + (found >= 0 ? label.length : 1)));
      return { box: range.getBoundingClientRect(), ...(found >= 0 ? { word: range } : {}) };
    };
    const fly = async ({ from, label }, line) => {
      line.scrollIntoView({ block: 'nearest' });
      const spot = landingOf(line, label);
      const box = spot.box;
      const to = { left: box.left + Math.min(box.width, 160) / 2, top: box.top + box.height / 2 };
      const ghost = element('div', { class: 'ghost' }, label);
      document.body.append(ghost);
      ghost.style.left = from.left - ghost.offsetWidth / 2 + 'px';
      ghost.style.top = from.top - ghost.offsetHeight / 2 + 'px';
      const duration = Math.min(700, Math.max(300, Math.hypot(to.left - from.left, to.top - from.top) * 0.9));
      await ghost.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(' + (to.left - from.left) + 'px, ' + (to.top - from.top) + 'px)' }], { duration, easing: 'cubic-bezier(.3, .7, .2, 1)', fill: 'forwards' }).finished;
      ghost.remove();
      return spot;
    };
    // The eye that followed the ghost finds where it landed: the word it wrote pulses, else its whole line.
    const pulse = (spot, line) => {
      if (spot.word) spot.word.surroundContents(element('mark', { class: 'landed' }));
      else line.classList.add('pulse');
    };

    const drawTrail = () => {
      trailElement.replaceChildren();
      const recap = state.recap ?? { lines: [] };
      for (const line of recap.lines) trailElement.append(element('button', { type: 'button', class: line.depth === 1 ? 'nested' : '', title: labels.changeAnswer, onclick: () => leave({ type: 'goto', index: line.index }) }, line.text));
      if (recap.heading) trailElement.append(element('div', { class: 'part' }, recap.heading));
    };

    // The lines of the preview an answer brought: each answer shows its own line, in the file already shown.
    const addedLines = (before, after) => {
      if (before === undefined || after === undefined || before.file !== after.file) return new Set();
      const left = new Map();
      for (const line of before.code.split('\\n')) left.set(line, (left.get(line) ?? 0) + 1);
      const added = new Set();
      after.code.split('\\n').forEach((line, index) => {
        if ((left.get(line) ?? 0) > 0) left.set(line, left.get(line) - 1);
        else if (line.trim() !== '') added.add(index);
      });
      return added;
    };
    let shown;

    // While a value is typed, the preview follows it without lighting each keystroke.
    const drawPreview = (typing = false) => {
      preview.hidden = state.preview === undefined;
      if (state.preview === undefined) { shown = undefined; return; }
      previewTitle.textContent = state.preview.title;
      file.textContent = state.preview.file;
      const added = addedLines(shown, state.preview);
      const lit = [];
      code.replaceChildren(...state.preview.code.split('\\n').map((line, index) => {
        const node = element('span', { class: 'line' }, line);
        if (added.has(index)) lit.push(node);
        return node;
      }));
      const light = () => lit.forEach((node) => { if (!node.classList.contains('pulse')) node.classList.add('added'); });
      const leaving = flight;
      flight = undefined;
      if (leaving === undefined || lit.length === 0) { if (!typing) light(); }
      // The question below the preview is drawn after it: the line is measured once the whole page stands.
      else requestAnimationFrame(async () => {
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        // An answer may bring an import along: the line to land on is the one that holds the answer.
        const target = lit.find((node) => node.textContent.includes(leaving.label)) ?? lit.find((node) => !/^\\s*import\\b/.test(node.textContent)) ?? lit[0];
        pulse(still ? landingOf(target, leaving.label) : await fly(leaving, target), target);
        light();
      });
      shown = state.preview;
      preview.querySelector('.warnings')?.remove();
      if (state.warnings) preview.insertBefore(element('div', { class: 'warnings' }, ...state.warnings.map((warning) => element('p', {}, icon('warning'), warning))), preview.firstChild);
    };

    const matches = (option, filter, chip) => {
      if (chip !== undefined && !(option.tags ?? []).includes(chip)) return false;
      const haystack = [option.label, option.description, option.detail].filter(Boolean).join(' ').toLowerCase();
      return filter.toLowerCase().split(/\\s+/).filter(Boolean).every((term) => haystack.includes(term));
    };

    // Below this, typing to filter saves nothing over a glance at the list.
    const SEARCHABLE_FROM = 6;
    // A server before the count of answers recalled each answer by a line of the recap.
    const answersGiven = (state) => state.answered ?? state.recap.lines.length;
    const optionCount = (step) => step.sections.reduce((count, section) => count + section.options.length, (step.pinned ?? []).length);

    const drawChoice = (step) => {
      const searchable = (step.filters ?? []).length > 0 || optionCount(step) >= SEARCHABLE_FROM;
      const filter = element('input', { class: 'field', type: 'text', placeholder: labels.filter, 'aria-label': labels.filter, role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'true', 'aria-controls': 'options' });
      const marked = [...step.sections.flatMap((section) => section.options), ...(step.pinned ?? [])].some((option) => option.suggested || ICONS[option.intention] !== undefined);
      const rows = 'rows' + (marked ? '' : ' bare');
      const list = element('div', { class: 'list ' + rows, id: 'options', role: 'listbox', 'aria-label': step.label, 'aria-owns': 'pinned-options', ...(searchable ? {} : { tabindex: '0' }) });
      const nothing = element('div', { class: 'empty', role: 'status' });
      const keys = searchable ? filter : list;
      const pinned = element('div', { class: 'pinned ' + rows, id: 'pinned-options', role: 'group' });
      let chip = undefined;
      const chips = element('div', { class: 'filters', role: 'group', 'aria-label': 'Filters' });
      for (const label of step.filters ?? []) {
        chips.append(element('button', { type: 'button', class: 'filter', 'aria-pressed': 'false', onclick: (event) => {
          chip = chip === label ? undefined : label;
          for (const button of chips.children) { button.classList.toggle('on', button.textContent === chip); button.setAttribute('aria-pressed', String(button.textContent === chip)); }
          active = 0;
          drawList();
          filter.focus();
        } }, label));
      }
      const optionNode = (option) => {
        const index = visible.length;
        visible.push(option);
        const said = 'option-' + index;
        const describedBy = [option.suggested && labels.suggested ? said + '-suggested' : '', option.description ? said + '-description' : '', option.detail ? said + '-detail' : ''].filter(Boolean).join(' ');
        return element('div', { class: 'option' + (index === active ? ' active' : ''), role: 'option', id: said, 'aria-selected': String(index === active), 'aria-label': option.label, ...(describedBy ? { 'aria-describedby': describedBy } : {}), onclick: (event) => choose(option, event.currentTarget), onmousemove: () => { if (active !== index) { active = index; highlight({ scroll: false }); } } },
          marked ? icon(option.suggested ? 'lightbulb' : ICONS[option.intention] ?? 'circle-small') : undefined,
          element('span', { class: 'label' }, option.label), option.suggested && labels.suggested ? element('span', { class: 'said-apart', id: said + '-suggested' }, labels.suggested) : undefined, option.description ? element('span', { class: 'description', id: said + '-description' }, option.description) : undefined,
          option.detail ? element('div', { class: 'detail', id: said + '-detail' }, option.detail) : undefined);
      };
      // An option that needs a value opens its field under it: choosing and typing it make one answer.
      let opened;
      let typed = '';
      const inlineField = (option) => {
        const field = element('input', { class: 'field inline', type: 'text', spellcheck: 'false', placeholder: option.input.placeholder ?? '', 'aria-label': option.label });
        field.value = typed;
        const status = element('div', { class: 'check', role: 'status' });
        const check = () => { typed = field.value; post({ type: 'check', step: step.id, value: option.id + ':' + field.value, preview: true }); };
        const send = () => { if (textOk) answer(option.id + ':' + field.value, field, field.value); };
        field.addEventListener('input', check);
        field.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') return;
          event.stopPropagation();
          if (event.key === 'Enter') { event.preventDefault(); send(); }
        });
        next.hidden = false;
        next.textContent = labels.next;
        next.disabled = true;
        next.onclick = send;
        textOk = false;
        setTimeout(() => { field.focus(); check(); });
        // An example is a whole value: it takes the place of what was typed, to be adjusted from there.
        const forms = (option.input.chips ?? []).length === 0 ? undefined : element('div', { class: 'chips' },
          ...(option.input.chips ?? []).map((chip) => element('button', { type: 'button', class: 'chip', title: chip.title, onclick: () => {
            field.value = chip.label;
            field.focus();
            check();
          } }, chip.label)));
        return element('div', { class: 'inline' }, field, forms, status);
      };
      // Choosing the way already writes it: the ghost leaves as the first preview of it comes back.
      const open = (option, node) => {
        departing(node, option.input.value || option.label);
        opened = option.id;
        typed = option.input.value;
        active = visible.indexOf(option);
        drawList();
        highlight();
      };
      const choose = (option, node) => (option.input ? open(option, node) : answer(option.id, node, option.label));
      const drawList = () => {
        list.replaceChildren();
        pinned.replaceChildren();
        visible = [];
        step.sections.forEach((section, sectionIndex) => {
          const options = section.options.filter((option) => matches(option, filter.value, chip));
          if (options.length === 0) return;
          const heading = section.label ? element('div', { class: 'section', id: 'section-' + sectionIndex }, section.label) : undefined;
          const answers = options.flatMap((option) => [optionNode(option), ...(opened === option.id ? [inlineField(option)] : [])]);
          list.append(element('div', { class: 'group', role: 'group', ...(heading ? { 'aria-labelledby': heading.id } : {}) }, heading, ...answers));
        });
        // A status rewritten as it stands is announced again at each keystroke.
        const said = visible.length > 0 ? '' : step.sections.some((section) => section.options.length > 0) ? labels.nothingMatches : labels.nothingDeclared;
        if (nothing.textContent !== said) nothing.textContent = said;
        for (const option of step.pinned ?? []) pinned.append(optionNode(option));
        pinned.hidden = (step.pinned ?? []).length === 0;
        highlight({ scroll: false });
      };
      const nodes = () => [...list.querySelectorAll('.option'), ...pinned.querySelectorAll('.option')];
      const highlight = ({ scroll } = { scroll: true }) => {
        nodes().forEach((node, index) => { node.classList.toggle('active', index === active); node.setAttribute('aria-selected', String(index === active)); });
        const current = nodes()[active];
        if (current) keys.setAttribute('aria-activedescendant', current.id); else keys.removeAttribute('aria-activedescendant');
        if (scroll) current?.scrollIntoView({ block: 'nearest' });
      };
      filter.addEventListener('input', () => { active = 0; drawList(); });
      keys.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') { active = Math.min(active + 1, visible.length - 1); highlight(); event.preventDefault(); }
        else if (event.key === 'ArrowUp') { active = Math.max(active - 1, 0); highlight(); event.preventDefault(); }
        else if (event.key === 'Enter' && visible[active]) choose(visible[active], nodes()[active]);
        else if (event.key === 'Backspace' && filter.value === '' && answersGiven(state) > 0) leave({ type: 'back' });
      });
      active = 0;
      if ((step.filters ?? []).length > 0) card.append(chips);
      if (searchable) card.append(filter);
      card.append(list, nothing, pinned);
      drawList();
      // A step that cannot tell which suggestion is right starts on none: Enter would follow its guess unread.
      active = step.startsUnchosen ? -1 : Math.max(0, visible.findIndex((option) => option.suggested));
      highlight();
      keys.focus();
    };

    const drawChecks = (step) => {
      const boxes = [];
      const list = element('div', { class: 'checks', role: 'group', 'aria-label': step.label });
      step.items.forEach((item, index) => {
        const box = element('input', { type: 'checkbox', id: 'check-' + index });
        box.checked = item.checked;
        boxes.push(box);
        list.append(element('label', { class: 'check-row', for: 'check-' + index },
          box,
          element('span', { class: 'check-label' }, item.label),
          item.detail ? element('span', { class: 'check-detail' }, item.detail) : element('span', {}),
          item.note ? element('span', { class: 'check-note' }, item.note) : undefined));
      });
      const ticked = () => step.items.filter((_item, index) => boxes[index].checked).map((item) => item.id);
      list.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); answer(JSON.stringify(ticked())); } });
      next.onclick = () => answer(JSON.stringify(ticked()));
      card.append(list);
      boxes[0]?.focus();
    };

    const drawText = (step) => {
      if (step.example) card.append(element('p', { class: 'hint example' }, icon('lightbulb'), ' ', element('code', {}, step.example)));
      const input = step.multiline
        ? element('textarea', { class: 'field code', rows: '5', spellcheck: 'false', placeholder: step.placeholder ?? '', 'aria-label': step.label })
        : element('input', { class: 'field', type: 'text', spellcheck: 'false', placeholder: step.placeholder ?? '', 'aria-label': step.label });
      input.value = step.value;
      for (const group of step.chips ?? []) {
        card.append(element('div', { class: 'chips' }, element('span', {}, group.label), ...group.chips.map((chip) => element('button', { type: 'button', class: 'chip', title: chip.title, onclick: () => {
          const start = input.selectionStart ?? input.value.length;
          const end = input.selectionEnd ?? start;
          // Spaced from its neighbours: a chip inserts a word, never glues to the next.
          const before = start > 0 && !/\\s/.test(input.value[start - 1]) ? ' ' : '';
          const after = end < input.value.length && !/\\s/.test(input.value[end]) ? ' ' : '';
          input.setRangeText(before + chip.label + after, start, end, 'end');
          input.focus();
          typed();
        } }, chip.label))));
      }
      const status = element('div', { class: 'check', role: 'status', id: 'field-reason' });
      const check = () => post({ type: 'check', step: step.id, value: input.value });
      const checkedOnAnswer = step.checkedOnAnswer === true;
      const send = () => answer(input.value, input, input.value);
      const typed = checkedOnAnswer ? () => { answerOnceChecked = undefined; status.textContent = ''; input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); } : check;
      const submit = () => {
        if (!checkedOnAnswer) { if (textOk) send(); return; }
        answerOnceChecked = send;
        checksAwaited += 1;
        check();
      };
      input.addEventListener('input', typed);
      // Code spans lines: Enter goes to the next one there, Cmd/Ctrl+Enter answers.
      input.addEventListener('keydown', (event) => { if (event.key === 'Enter' && (checkedOnAnswer || textOk) && (!step.multiline || event.metaKey || event.ctrlKey)) { event.preventDefault(); submit(); } });
      next.onclick = submit;
      card.append(input, status);
      if (step.later) card.append(element('button', { type: 'button', class: 'action later', title: labels.writeLater, onclick: () => answer('') }, step.later));
      input.focus();
      // An actor most often opens the step: the chips insert at its start until the author moves.
      if (step.chips) input.setSelectionRange(0, 0);
      textOk = false;
      answerOnceChecked = undefined;
      checksAwaited = 0;
      if (checkedOnAnswer) next.disabled = false;
      else check();
    };

    const status = (file) => (file.created ? labels.created : labels.modified);
    const drawFiles = () => {
      if (!state.files || state.files.length === 0) return [];
      return [element('h3', {}, labels.files), element('div', { class: 'files', role: 'list' }, ...state.files.map((file) =>
        element('div', { role: 'listitem' }, element('button', { type: 'button', class: 'file', title: labels.showFile, onclick: () => post({ type: 'showFile', file, title: file.path + ' (' + status(file) + ')' }) },
          icon(file.created ? 'diff-added' : 'diff-modified'),
          element('span', { class: 'path' }, file.path),
          element('span', { class: 'status' }, status(file)),
          element('span', { class: 'why' }, file.why)))))];
    };

    // Cancelling loses the answers given: the page asks first, in place of the button, never in a modal.
    let confirming;
    // Back to the question as it was left: what was being typed stays.
    const keepGoing = () => { confirming?.remove(); confirming = undefined; cancel.hidden = false; card.querySelector('input, textarea, .list')?.focus(); };
    const askToCancel = () => {
      if (confirming) { keepGoing(); return; }
      if (answersGiven(state) === 0) { leave({ type: 'cancel' }); return; }
      // Keep going is answered again by Continue: a check coming back while the author decides must not move on.
      answerOnceChecked = undefined;
      cancel.hidden = true;
      const keep = element('button', { type: 'button', class: 'action primary', onclick: keepGoing }, labels.keepGoing);
      confirming = element('div', { class: 'confirm', role: 'alertdialog' }, element('span', {}, labels.discardAnswers),
        element('button', { type: 'button', class: 'action', onclick: () => leave({ type: 'cancel' }) }, labels.discard), keep);
      cancel.after(confirming);
      keep.focus();
    };

    const draw = () => {
      confirming?.remove();
      confirming = undefined;
      cancel.hidden = false;
      labels = state.labels;
      back.textContent = labels.back;
      cancel.textContent = labels.cancel;
      drawTrail();
      drawPreview();
      card.replaceChildren();
      back.disabled = answersGiven(state) === 0;
      next.hidden = true;
      next.disabled = false;
      const step = state.step;
      if (step === undefined) {
        if (!state.finished) return;
        card.append(element('div', { class: 'ready' }, icon('pass'), element('strong', {}, labels.ready)), ...drawFiles(), ...(state.summary ?? []).map((line) => element('p', { class: 'hint' }, line)));
        next.hidden = false;
        next.textContent = labels.finish;
        next.onclick = () => post({ type: 'finish' });
        next.focus();
        return;
      }
      card.append(element('h2', {}, step.question));
      if (step.hint) card.append(element('p', { class: 'hint' }, step.hint));
      if (step.kind === 'choice') drawChoice(step);
      if (step.kind === 'checks') { next.hidden = false; next.textContent = labels.next; drawChecks(step); }
      if (step.kind === 'text') { next.hidden = false; next.textContent = labels.next; next.disabled = true; drawText(step); }
      if (step.kind === 'blocked') card.replaceChildren(element('div', { class: 'blocked' }, icon('warning'), element('div', {}, element('strong', {}, step.question), element('p', { class: 'hint' }, step.hint ?? ''))));
    };

    back.addEventListener('click', () => leave({ type: 'back' }));

    return {
      show: (shown) => { state = shown; draw(); },
      cancel: askToCancel,
      checked: (message) => {
        if (!state.step || message.step !== state.step.id) return;
        if (message.preview) { state = { ...state, preview: message.preview }; drawPreview(true); }
        const status = card.querySelector('.check');
        if (state.step.checkedOnAnswer) {
          checksAwaited = Math.max(0, checksAwaited - 1);
          if (checksAwaited > 0) return;
          const answering = answerOnceChecked;
          answerOnceChecked = undefined;
          if (answering === undefined) return;
          if (message.ok) { answering(); return; }
          if (status) { status.textContent = message.message ?? ''; status.classList.remove('ok'); }
          const field = card.querySelector('.field');
          field?.setAttribute('aria-invalid', 'true');
          field?.setAttribute('aria-describedby', 'field-reason');
          field?.focus();
          return;
        }
        textOk = message.ok;
        next.disabled = !message.ok;
        if (status) { status.textContent = message.message ?? ''; status.classList.toggle('ok', message.ok); }
      },
    };
  };
`;
