import { UI } from '@semantic-cucumber/cucumber';

import { OPENED_EVENTS_SERVICE, OPENED_FRONT, OPENED_FRONT_DEFINITION_WRITTEN, OPENED_FRONT_ONE_ROW_UNPLAYED, OPENED_PROJECT, OPENED_TUTORIAL, UNSERVED_PROJECTS } from '../places';

// The extension's panels are webviews, a frame within a frame. The library's locators do not enter a frame in the
// 0.1.0: Playwright's own syntax does it, read as it is by its client.
function inFrames(frames: readonly string[]) {
  const entered = frames.map((frame) => `${frame} >> internal:control=enter-frame`).join(' >> ');
  return {
    css: (selector: string) => UI.by.css(`${entered} >> ${selector}`),
    role: (role: string, name?: string | { name?: string; exact?: boolean }) => {
      const options = typeof name === 'string' ? { name } : (name ?? {});
      const named = options.name === undefined ? '' : `[name=${JSON.stringify(options.name)}${options.exact === false ? 'i' : 's'}]`;
      return UI.by.css(`${entered} >> internal:role=${role}${named}`);
    },
  };
}

export const InThePanel = inFrames(['iframe.webview.ready', 'iframe#active-frame']);
// Nothing tells two webviews apart from outside: the one opened last is the last in the page.
const InThePanelOpenedLast = inFrames(['iframe.webview.ready >> nth=-1', 'iframe#active-frame']);

const SERVER = new URL(process.env['APP_BASE_URL'] ?? 'http://127.0.0.1:8123').host;
const PROJECT = OPENED_PROJECT;

function workbenchAddress(folder: string, file?: string): string {
  const payload = [['skipWelcome', 'true'], ['skipReleaseNotes', 'true'], ...(file === undefined ? [] : [['openFile', `vscode-remote://${SERVER}${folder}/${file}`]])];
  return `/?folder=${encodeURIComponent(folder)}&payload=${encodeURIComponent(JSON.stringify(payload))}`;
}

export function workbenchAddressOf(file: string): string {
  return workbenchAddress(PROJECT, file);
}

export function workbenchAddressOfTheFront(file: string): string {
  return workbenchAddress(OPENED_FRONT, file);
}

const OPENED_PROJECTS: Readonly<Record<string, string>> = { orders: OPENED_PROJECT, storefront: OPENED_FRONT, 'storefront-one-row-unplayed': OPENED_FRONT_ONE_ROW_UNPLAYED, 'storefront-definition-written': OPENED_FRONT_DEFINITION_WRITTEN, shipping: OPENED_EVENTS_SERVICE, tutorial: OPENED_TUTORIAL };

/** The project a scenario names, among those prepare-workspace.sh copies. */
export function workbenchAddressIn(project: string, file?: string): string {
  const folder = OPENED_PROJECTS[project];
  if (folder === undefined) throw new Error(`No project "${project}" is opened: ${Object.keys(OPENED_PROJECTS).join(', ')}`);
  return workbenchAddress(folder, file);
}

export function workbenchAddressOfACopy(copy: string, file: string): string {
  return workbenchAddress(`${PROJECT}-${copy}`, file);
}

export function workbenchAddressOfTheProject(): string {
  return workbenchAddress(PROJECT);
}

export function workbenchAddressOfUnservedProject(project: string): string {
  return workbenchAddress(`${UNSERVED_PROJECTS}/${project}`, 'features/place-order.feature');
}

export const Workbench = UI.page({
  route: '/',
  scope: UI.wholeScreen,
  access: 'public',
  description: 'The workbench of the editor',
  elements: {
    lenses: UI.components.list<{ text: string }>(UI.by.css('.codelens-decoration a'), { description: 'The lenses above the scenarios' }),
    scenarioLines: UI.components.list<{ text: string }>(UI.by.css('.view-lines .view-line'), { description: 'The lines of the feature, with what the editor adds to them' }),
    codeLines: UI.components.list(UI.by.css('.monaco-editor[data-uri^="vscode-remote:"][data-uri$="ordering.steps.ts"]:not(.monaco-diff-editor .monaco-editor) .view-line'), {
      data: (line: Element) => ({
        text: (line.textContent ?? '').replace(/\u00a0/g, ' ').trim(),
        top: parseFloat((line as HTMLElement).style.top),
      }),
      description: 'The lines of code the steps file shows',
    }),
    featureEditor: UI.components.element(
      UI.by.css('.monaco-editor[data-uri$=".feature"]:not(.monaco-diff-editor .monaco-editor)'),
      (editor: Element) => ({
        lines: Array.from(editor.querySelectorAll('.view-lines .view-line')).map((line) => ({
          text: (line.textContent ?? '').replace(/\u00a0/g, ' '),
          top: (line as HTMLElement).style.top,
          words: Array.from(line.querySelectorAll('span span'))
            .filter((span) => (span.textContent ?? '').trim() !== '')
            .map((span) => {
              const style = getComputedStyle(span);
              return { text: (span.textContent ?? '').replace(/\u00a0/g, ' ').trim(), color: style.color, opacity: Number(style.opacity) };
            }),
        })),
        underlinedTops: Array.from(editor.querySelectorAll('.view-overlays [class*="squiggly-"]')).map((squiggle) => (squiggle.parentElement as HTMLElement | null)?.style.top ?? ''),
        // A line an extension decorates whole is drawn as a « cdr » box of a generated « ced- » class, at the height of the line.
        highlightedTops: Array.from(editor.querySelectorAll('.view-overlays .cdr[class*="ced-"]')).map((box) => (box.parentElement as HTMLElement | null)?.style.top ?? ''),
      }),
      {
        description:
          'The feature in view: its lines as drawn, the colour and opacity of their words, the lines underlined as problems and the lines an extension highlights whole',
      },
    ),
    hover: UI.components.element(UI.by.css('.monaco-hover'), (hover: Element) => ({ text: (hover as HTMLElement).innerText }), {
      description: 'The hover the editor shows',
    }),
    statusBar: UI.components.list<{ text: string }>(UI.by.css('.statusbar-item'), { description: 'The items of the status bar' }),
    problems: UI.components.element(UI.by.css('.markers-panel'), (panel: Element) => ({ text: (panel as HTMLElement).innerText }), {
      description: 'The Problems panel',
    }),
    openFiles: UI.components.element(
      UI.by.css('.monaco-workbench'),
      (workbench: Element) => ({
        // A diff shows the file as the assistant proposes it, never as written: only the editors of the files themselves count.
        editors: Array.from(workbench.querySelectorAll('.monaco-editor[data-uri^="vscode-remote:"]')).filter((editor) => editor.closest('.monaco-diff-editor') === null).map((editor) => ({
          uri: editor.getAttribute('data-uri') ?? '',
          text: Array.from(editor.querySelectorAll('.view-line')).map((line) => (line.textContent ?? '').replace(/\u00a0/g, ' ')).join('\n'),
          drawnLines: editor.querySelectorAll('.view-line').length,
          // The line the cursor is on, by the highlight drawn at its height. Inline: this function runs alone in the page.
          cursorLine: (() => {
            const highlight = editor.querySelector('.view-overlays .current-line')?.closest('[style*="top"]') as HTMLElement | null | undefined;
            const line = Array.from(editor.querySelectorAll('.view-line')).find((each) => highlight && (each as HTMLElement).style.top === highlight.style.top);
            return line === undefined ? undefined : (line.textContent ?? '').replace(/\u00a0/g, ' ').trim();
          })(),
        })),
        diffs: Array.from(workbench.querySelectorAll('.monaco-diff-editor .editor.modified .monaco-editor[data-uri]')).map((editor) => editor.getAttribute('data-uri') ?? ''),
        unsavedTabs: Array.from(workbench.querySelectorAll('[role="tab"].dirty .label-name')).map((label) => (label.textContent ?? '').trim()),
        tabs: Array.from(workbench.querySelectorAll('.tabs-container [role="tab"]')).map((tab) => tab.getAttribute('aria-label') ?? ''),
      }),
      { description: 'The editors of the open files with the text they show, the tabs marked unsaved and every open tab, read at one instant' },
    ),
    suggestions: UI.components.list(UI.by.css('.editor-widget.suggest-widget .monaco-list-row'), {
      data: (row: Element) => ({ text: ((row as HTMLElement).innerText ?? '').replace(/\s+/g, ' ').trim() }),
      description: 'The phrases the completion of the editor proposes, each with what it says beside it',
    }),
    assistantAnswers: UI.components.list(InThePanel.role('option'), {
      data: (option: Element) => ({
        // As the browser names it: each part of the option apart, as its accessibility tree shows them.
        name: option.getAttribute('aria-label') ?? Array.from(option.children).map((part) => (part.textContent ?? '').trim()).filter(Boolean).join(' '),
      }),
      description: 'The answers the assistant offers to its question, by the name a screen reader announces',
    }),
    assistantHeadings: UI.components.list(InThePanel.role('heading'), {
      data: (heading: Element) => ({ text: (heading.textContent ?? '').trim(), level: Number(heading.tagName.slice(1)) }),
      description: 'The headings of the assistant: its question, then the parts of the page',
    }),
    assistantButtons: UI.components.list(InThePanel.role('button'), {
      data: (button: Element) => ({ name: (button.textContent ?? '').trim(), enabled: !(button as HTMLButtonElement).disabled }),
      description: 'The buttons the assistant offers, and whether each can be pressed',
    }),
    assistantConfirmations: UI.components.list(InThePanel.role('alertdialog'), {
      data: (dialog: Element) => ({ text: (dialog as HTMLElement).innerText.replace(/\s+/g, ' ').trim() }),
      description: 'What the assistant asks to confirm before going on',
    }),
    filesToWrite: UI.components.list(InThePanel.css('.files .file'), {
      data: (file: Element) => ({
        text: (file as HTMLElement).innerText.replace(/\s+/g, ' ').trim(),
        announcedAsAButton: (file.getAttribute('role') ?? (file.tagName === 'BUTTON' ? 'button' : '')) === 'button',
      }),
      description: 'The files the assistant lists before writing them, and whether a screen reader announces each as a button',
    }),
    searchResults: UI.components.list(InThePanel.css('.result'), {
      data: (result: Element) => ({
        scenario: (result.querySelector('.name')?.textContent ?? '').trim(),
        reason: result.getAttribute('title') ?? '',
        announcedAs: (result.textContent ?? '').trim(),
        defectCount: (result.querySelector('.defect-count')?.textContent ?? '').trim(),
        defects: Array.from(result.querySelectorAll('.defects [role="listitem"]')).map((item) => ({
          text: (item.textContent ?? '').replace(/\s+/g, ' ').trim(),
          tone: item.classList.contains('failed') ? 'error' : item.classList.contains('warning') ? 'warning' : '',
        })),
      }),
      description: 'The scenarios the search panel lists, each with the reason of its rank, the name a screen reader announces, and its defects with their total and their tone',
    }),
    searchFilters: UI.components.list(InThePanel.role('group'), {
      data: (group: Element) => ({
        title: (group.querySelector('summary')?.firstChild?.textContent ?? '').trim(),
        values: Array.from(group.querySelectorAll('button')).map((button) => ({
          label: (button.firstChild?.textContent ?? '').trim(),
          count: Number(button.querySelector('.count')?.textContent ?? 'NaN'),
        })),
      }),
      description: 'The filters of the search panel, each value with the count it shows',
    }),
    searchEffects: UI.components.list(InThePanel.css('.effects button'), {
      data: (button: Element) => ({ name: button.getAttribute('aria-label') ?? '', pressed: button.getAttribute('aria-pressed') === 'true' }),
      description: 'The effects of the When beside the search box, each with the name a screen reader announces and whether it is pressed',
    }),
    restartButtonsNamedByTheirLabel: UI.components.list(InThePanel.role('button', { name: "Restart the project's server", exact: true }), {
      description: "The buttons a screen reader announces as « Restart the project's server », and nothing else",
    }),
    box: UI.components.element(
      InThePanel.css('body'),
      (body: Element) => {
        const textOf = (element: Element | null) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
        const cardsOf = (side: string) =>
          Array.from(body.querySelectorAll(`.side.${side} .card`)).map((card) => ({
            name: textOf(card.querySelector('.card-name')),
            label: textOf(card.querySelector('.card-label')),
            state: ['failed', 'notProduced', 'unchecked', 'absence'].find((state) => card.classList.contains(state)) ?? 'produced',
          }));
        return {
          actors: Array.from(body.querySelectorAll('.triggers .card-name')).map(textOf),
          inputs: cardsOf('in'),
          useCase: textOf(body.querySelector('.core-name')),
          outputs: cardsOf('out'),
          statuses: Array.from(body.querySelectorAll('.http-code')).map(textOf),
          gherkinShown: body.querySelector('#gherkin:not([hidden])') !== null,
          steps: Array.from(body.querySelectorAll('#gherkin li')).map((step) => ({
            text: textOf(step.querySelector('a') ?? step),
            failed: step.classList.contains('failed'),
            message: textOf(step.querySelector('.message')),
            said: [textOf(step), step.getAttribute('title') ?? '', step.getAttribute('aria-label') ?? '', step.className].join(' '),
          })),
        };
      },
      { description: 'The Box in view: its actor, its inputs and outputs with their state, its use case, the statuses on its wire, and its steps once unfolded' },
    ),
    sequenceLabels: UI.components.list(InThePanel.css('.seq-view svg text'), {
      data: (label: Element) => ({ text: (label.textContent ?? '').trim() }),
      description: 'The labels of the sequence diagram in the order it draws them: the participants, then the exchanges as time flows down',
    }),
    codeWithLenses: UI.components.list(UI.by.css('.monaco-editor[data-uri^="vscode-remote:"] .view-line, .monaco-editor[data-uri^="vscode-remote:"] .codelens-decoration'), {
      data: (element: Element) => {
        const placed = element.closest('[style*="top"]') as HTMLElement | null;
        return {
          text: (element.textContent ?? '').replace(/\u00a0/g, ' ').trim(),
          lens: element.classList.contains('codelens-decoration'),
          top: parseFloat(placed?.style.top ?? 'NaN'),
        };
      },
      description: 'The lines of the code in view and the lenses between them, each with its height on the page',
    }),
    peekEntries: UI.components.list(UI.by.css('.peekview-widget .ref-tree .monaco-list-row'), {
      data: (row: Element) => ({ text: (row.textContent ?? '').replace(/\s+/g, ' ').trim() }),
      description: 'The entries a peek view lists on its right: a file, then each place it shows',
    }),
    panelOpenedLast: UI.components.element(
      InThePanelOpenedLast.css('body'),
      (body: Element) => ({ text: (body as HTMLElement).innerText.replace(/\s+/g, ' ').trim() }),
      { description: 'What the page of the extension opened last shows, beside a panel already open' },
    ),
    densities: UI.components.list(InThePanelOpenedLast.css('button.preset'), {
      data: (density: Element) => ({ name: (density.querySelector('strong')?.textContent ?? '').trim(), pressed: density.getAttribute('aria-pressed') }),
      description: 'The densities the settings offer, and the one a screen reader hears as chosen',
    }),
    customerViewHeadingsNamedByTheActor: UI.components.list(InThePanel.role('heading', { name: 'Customer', exact: true }), {
      description: 'The headings of the actor view a screen reader announces as « Customer », and nothing else',
    }),
    boxLensSwitchesNamedByTheirLabel: UI.components.list(InThePanelOpenedLast.role('checkbox', { name: 'Box lens', exact: true }), {
      description: 'The switches a screen reader announces as « Box lens », and nothing else',
    }),
    gutter: UI.components.element(
      UI.by.css('.monaco-editor[data-uri^="vscode-remote:"][data-uri$=".feature"]'),
      (editor: Element) => ({
        lines: Array.from(editor.querySelectorAll('.view-line')).map((line) => ({
          text: (line.textContent ?? '').replace(/\u00a0/g, ' ').trim(),
          top: parseFloat((line as HTMLElement).style.top),
        })),
        glyphs: Array.from(editor.querySelectorAll('.glyph-margin-widgets .cgmr')).map((glyph) => ({
          classes: glyph.className,
          top: parseFloat((glyph as HTMLElement).style.top),
        })),
      }),
      { description: 'The lines of the feature in view and the icons of its gutter, each at its height' },
    ),
    keptEnvironments: UI.components.list(UI.by.css('.statusbar-item:has(.codicon-server-environment)'), {
      data: (item: Element) => ({ text: (item.textContent ?? '').trim() }),
      description: 'The kept environment the status bar shows, if any',
    }),
    panel: UI.components.element(
      InThePanel.css('body'),
      (body: Element) => ({ text: (body as HTMLElement).innerText.replace(/\s+/g, ' ').trim(), sequenceDrawn: body.querySelector('.seq-view svg') !== null }),
      { description: 'What the page of the extension in view shows: a Box, the search panel, and whether a sequence diagram is drawn' },
    ),
    scenarioSearch: UI.by.role('tab', 'Semantic Cucumber'),
    // A project without use case draws no lens: the count of its semantic steps tells its server answered.
    semanticStepsCount: UI.by.css('.statusbar-item:has-text("semantic")'),
    problemsCountedInStatusBar: UI.by.css('.statusbar-item [aria-label*="Warnings: "]:not([aria-label*="Warnings: 0"]) >> nth=0'),
    searchBox: InThePanel.role('searchbox'),
    // Not exact: the button's icon puts its glyph in its name (P3 of the defects), which its own scenario holds red.
    restartServer: InThePanel.role('button', { name: "Restart the project's server", exact: false }),
    outcomeInTheGutter: UI.by.css('.glyph-margin-widgets .cgmr:not(.codicon-testing-run-icon):not(.codicon-testing-run-all-icon) >> nth=0'),
    keptEnvironmentInTheStatusBar: UI.by.css('.statusbar-item:has(.codicon-server-environment)'),
    firstBoxLens: UI.by.css('.codelens-decoration a:text-is("Box") >> nth=0'),
    firstLens: UI.by.css('.codelens-decoration a >> nth=0'),
    problemsInStatusBar: UI.by.role('button', { name: 'Warnings', exact: false }),
    quickFixFromHover: UI.by.css('.monaco-hover a:has-text("Quick Fix")'),
    createUseCaseFromQuickFix: UI.by.role('option', { name: 'Create the use case', exact: false }),
    migrateFromQuickFix: UI.by.role('option', { name: 'Migrate this step', exact: false }),
    createDefinitionFromQuickFix: UI.by.role('option', { name: 'Create a definition for this step', exact: false }),
    createDefinitionFromHover: UI.by.css('.monaco-hover a:has-text("Create a definition")'),
    createDefinition: InThePanel.role('button', 'Create'),
    sequenceTab: InThePanel.role('button', 'Sequence'),
    boxTab: InThePanel.role('button', 'Box'),
    codeEditor: UI.by.css('.monaco-editor[data-uri^="vscode-remote:"] .view-lines'),
    commandPaletteInput: UI.by.css('.quick-input-widget input'),
    settingsGear: UI.by.css('.part.sidebar .title-actions a[aria-label="Settings"]'),
    gherkinOfTheBox: InThePanel.css('.core-hint'),
  },
});

export const stepInTheEditor = (step: string) => UI.by.css(`.view-lines .view-line:has-text(${JSON.stringify(step)}) span span >> nth=-1`);
// Not exact: an answer's name holds its description too (P1 of the defects), which its own scenario holds red.
export const assistantAnswer = (answer: string) => InThePanel.role('option', { name: answer, exact: false });
export const assistantField = (label: string) => InThePanel.role('textbox', label);
// Not exact: a line of the recap may say more than the answer it recalls.
export const recapAnswer = (answer: string) => InThePanel.role('button', { name: answer, exact: false });
export const assistantButton = (name: string) => InThePanel.role('button', name);
// Not by role: a line of the recap is a button that names the file too (« Written into … »), and would answer as well.
export const fileToWrite = (file: string) => InThePanel.css(`.files .file:has-text(${JSON.stringify(file)})`);
export const lensAbove = (lens: string) => UI.by.css(`.codelens-decoration a:text-is(${JSON.stringify(lens)}) >> nth=0`);
// By its whole title, its count beside: « System » would open « System kind » first.
export const filterGroup = (filter: string) => InThePanel.css(`details > summary:text-matches(${JSON.stringify(`^${filter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\d*$`)})`);
export const searchView = (view: string) => InThePanel.role('tab', view);
// Among the values of the filters only: a result is a button too, whose scenario may say the same words.
export const filterValue = (value: string) => InThePanel.css(`details .values button:has-text(${JSON.stringify(value)})`);
// Not by role: a result is named by all it shows, its scenario first, which another scenario's name may begin with.
// Not exact: an effect is announced with the scenarios it keeps.
export const effectToggle = (effect: string) => InThePanel.css(`.effects button[aria-label^=${JSON.stringify(effect)}]`);
export const searchResult = (scenario: string) => InThePanel.css(`.result:has(.name:text-is(${JSON.stringify(scenario)}))`);
export const cardOfTheBox = (name: string) => InThePanel.role('link', { name, exact: true });
export const lensSaying = (words: string) => UI.by.css(`.codelens-decoration a:has-text(${JSON.stringify(words)}) >> nth=0`);
export const entryOfThePicker = (name: string) => UI.by.css(`.quick-input-widget .monaco-list-row:has-text(${JSON.stringify(name)}) >> nth=0`);
// Not exact: a switch's name holds its setting key too (P12 of the defects).
export const settingSwitch = (label: string) => InThePanel.role('checkbox', { name: label, exact: false });
// Not exact: a density's name holds its description too.
export const densityButton = (density: string) => InThePanel.role('button', { name: density, exact: false });
export const editorTab = (file: string) => UI.by.css(`.tabs-container [role="tab"][aria-label^=${JSON.stringify(file)}]`);
export const runInTheGutter = (scenario: string) =>
  UI.by.css(`.codicon-testing-run-icon:left-of(.view-line:has-text(${JSON.stringify(`Scenario: ${scenario}`)})) >> nth=0`);
export const wordOfAStep = (step: string, word: string) =>
  UI.by.css(`.view-lines .view-line:has-text(${JSON.stringify(step)}) span span:text-is(${JSON.stringify(word)}) >> nth=0`);
export const suggestionOfTheCompletion = (label: string) => UI.by.css(`.editor-widget.suggest-widget .monaco-list-row:has-text(${JSON.stringify(label)}) >> nth=0`);
// The nearest above the row: a layout selector ranks what it finds by distance.
export const boxLensAboveTheRow = (row: string) => UI.by.css(`.codelens-decoration a:text-is("Box"):above(.view-line:has-text(${JSON.stringify(row)})) >> nth=0`);
export const nameInTheCode = (name: string) => UI.by.css(`.view-lines .view-line span span:text-is(${JSON.stringify(name)}) >> nth=0`);
