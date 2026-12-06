import type { ComposerObservation, ComposerView, ObservedFamily, ObservedItem } from '@semantic-cucumber/cucumber/lsp-protocol';

import { draftGivenPhrase, draftThenPhrase } from './step-draft';
import { escapeHtml } from './view-html';

/** The words of the page around what a run observed: what it observed is the server's. */
export interface ObservedTexts {
  readonly heading: string;
  readonly systemToName: string;
  readonly allPlaced: string;
  readonly running: string;
  readonly blocking: string;
  readonly proposed: string;
  /** `{count}` the calls of the act a Given's mock answered. */
  readonly served: string;
  readonly newThen: string;
  readonly newGiven: string;
  readonly detach: string;
}

const FAMILY_ICONS: Readonly<Record<ObservedFamily, string>> = { db: 'database', api: 'globe', messages: 'broadcast' };

/**
 * The band between the Box and the scenario: the offer to run the scenario observed, or what its act touched, by
 * family, each item to drag on a Then. Dropped back on the band, an item leaves its Then.
 */
export function renderObservedBand(view: Pick<ComposerView, 'observe' | 'observation'>, texts: ObservedTexts, running: boolean): string {
  if (running) return `<div class="observed-running"><i class="codicon codicon-loading codicon-modifier-spin"></i> ${escapeHtml(texts.running)}</div>`;
  if (view.observation !== undefined) return renderUnplaced(view.observation, texts);
  if (view.observe !== undefined) return `<div class="observed-offer"><button type="button" class="action primary" data-observe>${escapeHtml(view.observe.label)}</button></div>`;
  return '';
}

function renderUnplaced(observation: ComposerObservation, texts: ObservedTexts): string {
  const groups = observation.unplaced.map(
    (group) => `<div class="observed-group"><div class="observed-family">${escapeHtml(group.label)}</div><div class="observed-items">${renderPlacedItems(group.items, texts).join('')}</div></div>`,
  );
  const body = groups.length === 0 ? `<div class="observed-empty">${escapeHtml(texts.allPlaced)}</div>` : `<div class="observed-groups">${groups.join('')}</div>`;
  const reads =
    observation.reads === undefined
      ? ''
      : `<details class="observed-reads"><summary>${escapeHtml(observation.reads.label)} (${observation.reads.items.length})</summary><div class="observed-items">${renderPlacedItems(observation.reads.items, texts).join('')}</div></details>`;
  return `<div class="observed-drop" data-unassign><div class="observed-heading"><i class="codicon codicon-chevron-down"></i> ${escapeHtml(texts.heading)}</div>${body}${reads}</div>`;
}

/** Each item as a card of its own, draggable by its id: on a box, in the band. */
export function renderPlacedItems(items: readonly ObservedItem[], texts: ObservedTexts): string[] {
  return items.map((item) => {
    const system = item.system === undefined ? `<span class="observed-system missing">${escapeHtml(texts.systemToName)}</span>` : `<span class="observed-system">${escapeHtml(item.system.part === undefined ? item.system.key : `${item.system.key} · ${item.system.part}`)}</span>`;
    const route = item.route === undefined ? '' : `<div class="observed-route">${escapeHtml(item.route.proposed)}</div>`;
    const operation = item.operation === undefined ? '' : `<div class="observed-operation">${escapeHtml(item.operation)}</div>`;
    const served = item.served === undefined ? '' : `<div class="observed-served">${escapeHtml(texts.served.replace('{count}', String(item.served)))}</div>`;
    return (
      `<div class="observed-item" draggable="true" data-item="${escapeHtml(item.id)}" data-phrase="${escapeHtml(draftThenPhrase(item))}" data-given-phrase="${escapeHtml(draftGivenPhrase(item))}" title="${escapeHtml(item.title)}">` +
      `<div class="observed-head"><i class="codicon codicon-${FAMILY_ICONS[item.family]}"></i><span class="observed-title">${escapeHtml(item.title)}</span><span class="observed-verb">${escapeHtml(item.verb)}</span></div>` +
      `${system}${renderFields(item)}${route}${operation}${served}</div>`
    );
  });
}

/** Each item a box holds as a chip: its icon, its title and the link that detaches it; the rest in its tooltip. */
export function renderAttachedItems(items: readonly ObservedItem[], texts: ObservedTexts): string[] {
  return items.map(
    (item) =>
      `<div class="observed-item attached" draggable="true" data-item="${escapeHtml(item.id)}" data-phrase="${escapeHtml(draftThenPhrase(item))}" data-given-phrase="${escapeHtml(draftGivenPhrase(item))}" title="${escapeHtml(tooltipOf(item))}">` +
      `<i class="codicon codicon-${FAMILY_ICONS[item.family]}"></i><span class="observed-title">${escapeHtml(item.title)}</span>` +
      `<button type="button" class="observed-detach" data-detach="${escapeHtml(item.id)}" title="${escapeHtml(texts.detach)}"><i class="codicon codicon-link"></i></button></div>`,
  );
}

function tooltipOf(item: ObservedItem): string {
  const system = item.system === undefined ? [] : [item.system.part === undefined ? item.system.key : `${item.system.key} · ${item.system.part}`];
  const tied = item.fields.filter((field) => field.word !== undefined).map((field) => `${field.name} ← ${field.word}`);
  return [item.title, item.verb, ...system, ...tied].join(' · ');
}

function renderFields(item: ObservedItem): string {
  const tied = item.fields.filter((field) => field.word !== undefined);
  const others = item.fields.length - tied.length;
  if (item.fields.length === 0) return '';
  const rows = tied.map((field) => `<li class="tied">${escapeHtml(field.name)} ← ${escapeHtml(field.word ?? '')}</li>`);
  return `<ul class="observed-fields">${rows.join('')}${others === 0 ? '' : `<li class="more">+${others}</li>`}</ul>`;
}

/** A count of what blocks writing the step, a dot for what is left to confirm; nothing once nothing is left. */
export function renderBadge(badge: { readonly blocking: number; readonly proposed: number } | undefined, texts: ObservedTexts): string {
  if (badge === undefined || (badge.blocking === 0 && badge.proposed === 0)) return '';
  const blocking = badge.blocking === 0 ? '' : `<span class="badge blocking" title="${escapeHtml(texts.blocking)}">${badge.blocking}</span>`;
  const proposed = badge.proposed === 0 ? '' : `<span class="badge proposed" title="${escapeHtml(texts.proposed)}"></span>`;
  return `<span class="badges">${blocking}${proposed}</span>`;
}

export const OBSERVED_STYLES = `
  .observed { flex: 0 0 auto; max-height: 22vh; overflow: auto; border-top: 1px solid var(--line); padding: 8px 20px; }
  .observed-offer { display: flex; justify-content: center; }
  .observed-running { color: var(--muted); text-align: center; }
  .observed-drop { border-radius: 4px; }
  .observed-heading { cursor: pointer; }
  .observed.folded .observed-groups, .observed.folded .observed-reads, .observed.folded .observed-empty { display: none; }
  .observed-heading, .observed-family { color: var(--muted); font-size: .8em; text-transform: uppercase; letter-spacing: .04em; margin: 0 0 6px; }
  .observed-groups { display: flex; flex-wrap: wrap; gap: 14px; }
  .observed-group { min-width: 0; }
  .observed-items { display: flex; flex-wrap: wrap; gap: 8px; }
  .observed-empty { color: var(--muted); }
  .observed-item { width: 210px; box-sizing: border-box; padding: 6px 8px; border: 1px solid var(--line); border-radius: 4px; background: var(--card); cursor: grab; font-size: .82em; text-align: left; }
  .card .observed-item, .core .observed-item { width: auto; margin-top: 6px; cursor: grab; }
  .card-effects { align-self: stretch; display: flex; flex-direction: column; gap: 3px; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); min-width: 0; }
  .card-effects .observed-item { width: 100%; margin-top: 0; min-width: 0; font-size: .78em; }
  .card-effects .observed-item.attached .observed-title { white-space: normal; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.3; }
  .observed-item.attached { display: flex; gap: 6px; align-items: center; padding: 3px 4px 3px 8px; }
  .observed-item.attached .observed-title { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .observed-detach { flex: 0 0 auto; padding: 2px; border: 0; border-radius: 3px; background: transparent; color: var(--muted); cursor: pointer; }
  .observed-detach:hover { color: var(--vscode-foreground); background: color-mix(in srgb, var(--accent) 20%, transparent); }
  .observed-item.dragging { opacity: .5; }
  .observed-head { display: flex; gap: 6px; align-items: center; min-width: 0; }
  .observed-title { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; font-family: var(--vscode-editor-font-family); }
  .observed-verb { color: var(--accent); font-family: var(--vscode-editor-font-family); }
  .observed-system { display: block; color: var(--muted); margin-top: 2px; }
  .observed-system.missing { color: var(--warn); }
  .observed-fields { margin: 4px 0 0; padding: 0; list-style: none; font-family: var(--vscode-editor-font-family); }
  .observed-fields .more { color: var(--muted); }
  .observed-reads { margin-top: 8px; color: var(--muted); }
  .observed-reads summary { cursor: pointer; font-size: .85em; margin-bottom: 6px; }
  .observed-served { margin-top: 2px; color: var(--ok); }
  .observed-route, .observed-operation { margin-top: 2px; font-family: var(--vscode-editor-font-family); color: var(--muted); overflow-wrap: anywhere; }
  .badges { position: absolute; top: -7px; left: -7px; display: flex; gap: 3px; }
  .badge { min-width: 16px; height: 16px; border-radius: 8px; font-size: 11px; line-height: 16px; text-align: center; color: var(--vscode-badge-foreground, #fff); background: var(--warn); }
  .badge.proposed { min-width: 10px; width: 10px; height: 10px; margin-top: 3px; background: var(--accent); }
  .new-step { margin-top: 8px; padding: 10px 8px; border: 1px dashed var(--line); border-radius: 4px; color: var(--muted); text-align: center; font-size: .82em; }
  .drop-over { outline: 2px dashed var(--accent); outline-offset: 3px; }
  .observed.arrived { animation: observed-arrived 900ms ease-out; }
  @keyframes observed-arrived { from { box-shadow: inset 0 0 0 2px var(--accent); background: color-mix(in srgb, var(--accent) 16%, transparent); } to { box-shadow: inset 0 0 0 0 transparent; background: transparent; } }
`;
