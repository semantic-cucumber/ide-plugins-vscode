import type { ComposerView, UseCaseOffered } from '@semantic-cucumber/cucumber/lsp-protocol';

import { escapeHtml } from './view-html';

/** The words of the dialog; the use cases are the server's. */
export interface UseCaseModalTexts {
  readonly question: string;
  /** `{useCase}` the use case the When already plays. */
  readonly observeUseCase: string;
  readonly observeScenario: string;
  readonly intro: string;
  readonly note: string;
  readonly field: string;
  readonly newUseCase: string;
  /** `{count}` the use cases the filter leaves out. */
  readonly more: string;
  readonly example: string;
  readonly start: string;
  readonly notNow: string;
  readonly running: string;
  readonly startingEnvironment: string;
  readonly failed: string;
  readonly close: string;
}

/**
 * The observation offered before the scenario is run: which use case it tests while its When plays none — one field
 * that filters the project's, those of the domain of its feature first, or describes a new one — else only whether to
 * observe the use case its When plays.
 */
export function renderUseCaseModal(observe: NonNullable<ComposerView['observe']>, playing: string | undefined, texts: UseCaseModalTexts): string {
  const intro = `<p class="use-case-intro">${escapeHtml(texts.intro)}</p>`;
  if (observe.useCases === undefined) {
    const question = playing === undefined ? texts.observeScenario : texts.observeUseCase.replace('{useCase}', playing);
    return `<div class="modal-card"><div class="ask-view" id="ask-view"><h2 id="use-case-question">${escapeHtml(question)}</h2>${intro}${renderActions(texts, false)}</div>${renderRunView(texts)}</div>`;
  }
  return (
    `<div class="modal-card"><div class="ask-view" id="ask-view">` +
    `<h2 id="use-case-question">${escapeHtml(texts.question)}</h2>` +
    intro +
    `<p class="use-case-note">${escapeHtml(texts.note)}</p>` +
    `<label for="new-use-case">${escapeHtml(texts.field)}<span class="use-case-new" id="use-case-new" hidden>${escapeHtml(texts.newUseCase)}</span></label>` +
    `<div class="use-case-field"><input type="text" id="new-use-case" placeholder="${escapeHtml(texts.example)}" autocomplete="off" role="combobox" aria-controls="use-cases" aria-autocomplete="list">` +
    `<div class="use-cases" id="use-cases" role="listbox" hidden>${observe.useCases.map(renderOption).join('')}` +
    `<p class="use-case-more" id="use-case-more" data-text="${escapeHtml(texts.more)}" hidden></p></div></div>` +
    renderActions(texts, true) +
    `</div>${renderRunView(texts)}</div>`
  );
}

/** The run once started: what it does with its environment, each step as it goes, why it failed when it did. */
function renderRunView(texts: UseCaseModalTexts): string {
  return (
    `<div class="run-view" id="run-view" hidden><h2>${escapeHtml(texts.running)}</h2>` +
    `<p class="run-environment" id="run-environment">${escapeHtml(texts.startingEnvironment)}</p>` +
    `<ol class="run-steps" id="run-steps"></ol>` +
    `<div class="run-failure" id="run-failure" hidden><h3>${escapeHtml(texts.failed)}</h3><p class="run-cause" id="run-cause"></p><p class="run-action" id="run-action"></p><pre class="run-details" id="run-details"></pre></div>` +
    `<div class="modal-actions"><span class="run-elapsed" id="run-elapsed"></span><button type="button" class="action" id="run-close" hidden>${escapeHtml(texts.close)}</button></div></div>`
  );
}

function renderOption(useCase: UseCaseOffered): string {
  return `<button type="button" class="use-case" role="option" tabindex="-1" data-use-case="${escapeHtml(useCase.name)}" data-in-domain="${useCase.inDomain}"><span>${escapeHtml(useCase.description)}</span><code>${escapeHtml(useCase.name)}</code></button>`;
}

function renderActions(texts: UseCaseModalTexts, waitsForAnswer: boolean): string {
  return (
    `<div class="modal-actions"><button type="button" class="action" id="not-now">${escapeHtml(texts.notNow)}</button>` +
    `<button type="button" class="action primary" id="start-observation"${waitsForAnswer ? ' disabled' : ''}>${escapeHtml(texts.start)}</button></div>`
  );
}

export const USE_CASE_MODAL_STYLES = `
  .modal { position: fixed; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.15); }
  .modal[hidden] { display: none; }
  .modal-card { box-sizing: border-box; width: min(460px, 100%); overflow: visible; padding: 20px 22px; border: 1px solid var(--line); border-radius: 8px;
    background: var(--vscode-editorWidget-background, var(--vscode-editor-background)); box-shadow: 0 8px 28px rgba(0,0,0,.35); }
  .modal-card h2 { margin: 0 0 6px; font-size: 1.15em; }
  .use-case-intro { margin: 0 0 10px; }
  .use-case-note { margin: 0 0 14px; color: var(--muted); font-size: .9em; }
  .use-case-field { position: relative; }
  .use-cases { position: absolute; top: 100%; left: 0; right: 0; z-index: 1; max-height: 240px; overflow: auto; margin-top: 2px; padding: 4px;
    border: 1px solid var(--vscode-editorSuggestWidget-border, var(--line)); border-radius: 4px;
    background: var(--vscode-editorSuggestWidget-background, var(--vscode-editorWidget-background, var(--vscode-editor-background))); box-shadow: 0 6px 18px rgba(0,0,0,.35); }
  .use-cases[hidden] { display: none; }
  .use-case[hidden] { display: none; }
  .use-case-new { display: inline-block; margin-left: 8px; padding: 0 6px; border-radius: 3px; font-size: .8em; color: var(--vscode-badge-foreground, #fff); background: var(--accent); }
  .use-case-new[hidden] { display: none; }
  .use-case-more { margin: 4px 0 0; color: var(--muted); font-size: .85em; }
  .use-case { display: flex; width: 100%; justify-content: space-between; gap: 12px; margin: 0 0 2px; padding: 5px 8px; border: 1px solid transparent; border-radius: 4px;
    background: transparent; color: var(--vscode-foreground); font: inherit; text-align: left; cursor: pointer; }
  .use-case:hover, .use-case.chosen, .use-case.active { border-color: var(--accent); }
  .use-case.active { background: var(--vscode-editorSuggestWidget-selectedBackground, color-mix(in srgb, var(--accent) 22%, transparent)); }
  .use-case.chosen { background: color-mix(in srgb, var(--accent) 14%, transparent); }
  .use-case code { color: var(--muted); font-family: var(--vscode-editor-font-family); }
  .modal-card label { display: block; margin: 4px 0 4px; color: var(--muted); font-size: .85em; }
  #new-use-case { box-sizing: border-box; width: 100%; padding: 6px 8px; color: var(--vscode-input-foreground); background: var(--vscode-input-background);
    border: 1px solid var(--vscode-input-border, var(--line)); border-radius: 4px; font: inherit; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  .modal.melting { background: transparent; transition: background 600ms ease-in; }
  .modal-card.melting { transition: transform 600ms cubic-bezier(.55,0,.75,.2), opacity 600ms ease-in; pointer-events: none; }
  .run-view h2 { margin: 0 0 6px; font-size: 1.15em; }
  .run-environment { margin: 0 0 8px; color: var(--muted); }
  .run-steps { max-height: 40vh; overflow: auto; margin: 0; padding: 0; list-style: none; font-family: var(--vscode-editor-font-family); font-size: .85em; }
  .run-steps li { display: flex; gap: 6px; align-items: baseline; padding: 2px 0; }
  .run-steps .run-step-text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  .run-steps .run-step-time { flex: 0 0 auto; min-width: 4em; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--muted); }
  .run-steps .passed .codicon { color: var(--ok); } .run-steps .failed .codicon { color: var(--ko); } .run-steps .running .codicon { color: var(--accent); }
  .run-steps .run-step-message { display: block; color: var(--ko); white-space: pre-wrap; }
  .run-failure h3 { margin: 12px 0 4px; font-size: 1em; color: var(--ko); }
  .run-cause { margin: 0 0 4px; } .run-action { margin: 0 0 6px; color: var(--muted); }
  .run-details { max-height: 20vh; overflow: auto; margin: 0; padding: 6px 8px; border-radius: 4px; background: var(--vscode-textCodeBlock-background, rgba(127,127,127,.1)); font-size: .8em; white-space: pre-wrap; }
  .run-elapsed { margin-right: auto; color: var(--muted); font-size: .85em; }
`;
