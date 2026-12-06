import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ComposerView, ObservedItem } from '@semantic-cucumber/cucumber/lsp-protocol';

import { renderComposerBox } from '../src/views/composer-box-html';
import { composerPage } from '../src/views/composer-page';
import { renderObservedBand, type ObservedTexts } from '../src/views/observed-html';
import { renderUseCaseModal, type UseCaseModalTexts } from '../src/views/use-case-modal';
import { ViewLinks } from '../src/views/view-html';
import { DARK_MODERN } from './dark-modern';

/**
 * The composer as a plain page, outside VS Code, on an example of an observed run written by hand: the gestures of the
 * page (drag, drop, run) are tried for real, the server's placing is played by a stand-in that moves the item dropped.
 * `npm run preview-composer -- <out dir>`.
 */
const [out] = process.argv.slice(2);
if (out === undefined) throw new Error('Usage: preview-composer <out dir>');

const TEXTS: ObservedTexts = {
  heading: 'What the act touched: drop each on a Then',
  systemToName: 'system to name',
  allPlaced: 'Everything the act touched is placed',
  running: 'Running the scenario, observed step by step…',
  blocking: 'Decisions left before writing the step',
  proposed: 'Proposals left to confirm',
  served: 'answered {count} calls of the act',
  newThen: 'Drop an effect here for a new Then',
  newGiven: 'Drop an input here for a new Given', detach: 'Detach from this step',
};

const profile: ObservedItem = {
  id: '0:0',
  family: 'api',
  title: 'GET /customers/me',
  verb: 'answers',
  fields: [{ name: 'roles', value: 'merchandiser', checked: false }],
  operation: 'getMe',
  decisions: 1,
  proposals: 1,
  served: 2,
};
const realm: ObservedItem = { id: '3:2', family: 'api', title: 'GET wiremock:8080/realms/shop', verb: 'requested', fields: [], operation: 'getShop', decisions: 1, proposals: 1 };
const parcelIds: ObservedItem = {
  id: '2:0',
  family: 'api',
  title: 'POST /carrier/internal/orders/o-1042/labels',
  verb: 'answers',
  fields: [{ name: 'orderId', value: 'o-1042', word: 'o-1042', checked: true }],
  route: { observed: '/carrier/internal/orders/o-1042/labels', proposed: '/carrier/internal/orders/:orderId/labels' },
  operation: 'createLabels',
  decisions: 1,
  proposals: 3,
};
const created: ObservedItem = {
  id: '3:0',
  family: 'db',
  title: 'checkout · created',
  verb: 'createdIn',
  fields: [
    { name: 'order_id', value: 'o-1042', checked: false },
    { name: 'customer_id', value: 'c-7', checked: false },
  ],
  decisions: 1,
  proposals: 0,
};
const published: ObservedItem = { id: '3:1', family: 'messages', title: 'orders.checkout-events', verb: 'sent', fields: [{ name: 'orderId', value: 'o-1042', checked: false }], decisions: 1, proposals: 0 };

const VIEW: ComposerView = {
  title: 'A customer adds a checkout event',
  steps: [
    { line: 6, keyword: 'Given', text: 'the customer account is restricted', fromBackground: true, state: 'plain', absence: false, type: 'plain step, to migrate', systems: [], badge: { blocking: 1, proposed: 1 } },
    { line: 1, keyword: 'Given', text: 'the order "o-1042" has no owner', fromBackground: false, state: 'semantic', absence: false, mark: 'done', type: 'State set up', systems: [] },
    { line: 2, keyword: 'Given', text: 'the order "o-1042" holds the product "sku-1"', fromBackground: false, state: 'plain', absence: false, mark: 'migrate', type: 'plain step, to migrate', systems: [], badge: { blocking: 1, proposed: 3 } },
    { line: 3, keyword: 'When', text: 'the customer adds a checkout event to the order "o-1042"', fromBackground: false, state: 'plain', absence: false, mark: 'migrate', type: 'plain step, to migrate', systems: [] },
    { line: 4, keyword: 'Then', text: 'the checkout of the order "o-1042" is recorded', fromBackground: false, state: 'plain', absence: false, mark: 'migrate', type: 'plain step, to migrate', systems: [] },
    { line: 5, keyword: 'Then', text: 'the event of the order "o-1042" is published', fromBackground: false, state: 'plain', absence: false, mark: 'migrate', type: 'plain step, to migrate', systems: [] },
  ],
  box: {
    hint: 'Click a dashed box to fill it, a plain step to migrate it.',
    triggers: { heading: 'Actors', steps: [], empty: 'no actor yet' },
    inputs: { heading: 'Given', steps: [0, 1, 2], empty: 'no Given yet' },
    core: { heading: 'Use case', steps: [3], empty: 'no When yet' },
    outputs: { heading: 'Then', steps: [4, 5], empty: 'no Then yet' },
    statuses: [],
  },
  tasks: [],
  write: 'Update the scenario',
  observation: {
    placed: [
      { line: 6, fromBackground: true, items: [profile] },
      { line: 2, fromBackground: false, items: [parcelIds] },
    ],
    unplaced: [
      { family: 'db', label: 'Databases', items: [created] },
      { family: 'messages', label: 'Messages', items: [published] },
    ],
    reads: { label: 'Read by the act, set up outside the scenario', items: [realm] },
  },
};

const SCENARIO = [
  '  Scenario: A customer adds a checkout event',
  '    Given the order "o-1042" has no owner',
  '    And the order "o-1042" holds the product "sku-1"',
  '    When the customer adds a checkout event to the order "o-1042"',
  '    Then the checkout of the order "o-1042" is recorded',
  '    And the event of the order "o-1042" is published',
].join('\n');

/** The server as far as the page needs it: an item dropped on a Then lands on it, an item dropped back leaves it. */
function composed(assignments: ReadonlyMap<string, number>): object {
  const dropped = (line: number) => [created, published, realm].filter((item) => assignments.get(item.id) === line);
  const takes = (step: ComposerView['steps'][number]) => step.keyword !== 'When' && !step.fromBackground;
  const placed = VIEW.steps
    .filter((step) => takes(step) || step.fromBackground)
    .flatMap((step) => {
      const already = VIEW.observation!.placed.find((entry) => entry.line === step.line && entry.fromBackground === step.fromBackground)?.items ?? [];
      const items = [...already, ...(takes(step) ? dropped(step.line) : [])];
      return items.length === 0 ? [] : [{ line: step.line, fromBackground: step.fromBackground, items }];
    });
  const view: ComposerView = {
    ...VIEW,
    steps: VIEW.steps.map((step) => (takes(step) && dropped(step.line).length > 0 ? { ...step, badge: { blocking: dropped(step.line).length, proposed: 0 } } : step)),
    observation: {
      placed,
      unplaced: VIEW.observation!.unplaced.map((group) => ({ ...group, items: group.items.filter((item) => !assignments.has(item.id)) })).filter((group) => group.items.length > 0),
      ...(assignments.has(realm.id) ? {} : { reads: VIEW.observation!.reads! }),
    },
  };
  return { type: 'composed', title: view.title, html: renderComposerBox(view, new ViewLinks(), TEXTS), observed: renderObservedBand(view, TEXTS, false), useCaseModal: '', steps: view.steps, tasks: view.tasks, write: view.write };
}

const states: Record<string, object> = { none: composed(new Map()) };
const MODAL_TEXTS: UseCaseModalTexts = {
  question: 'Which use case does this scenario test?',
  observeUseCase: 'Observe the use case “{useCase}”?',
  observeScenario: 'Observe this scenario?',
  intro: 'This migration assistant runs the scenario and listens to everything it touches. In a few clicks, you can then fill the gaps.',
  note: 'A use case is the feature under test, not this scenario: a scenario plays one variant of it.',
  field: 'Use case: pick one of the project or describe a new one',
  newUseCase: 'New use case',
  more: '{count} more: type to filter',
  example: 'e.g. Place an order',
  start: 'Start the observation',
  notNow: 'Not now',
  running: 'Observing the scenario',
  startingEnvironment: 'Starting the run…',
  failed: 'The observation did not go through',
  close: 'Close',
};
const OFFERED = { label: 'Run this scenario to see what it touches' };
const USE_CASES = [
  { name: 'cancelOrder', description: 'Cancel an order', inDomain: true },
  { name: 'placeOrder', description: 'Place an order', inDomain: true },
  { name: 'reserveStock', description: 'Reserve the stock', inDomain: false },
];
// `?offer`: the scenario not observed yet, its When playing no use case — the use case asked before the run;
// `?offer&playing`: its When playing one — only whether to observe it.
const offer = { ...composed(new Map()), observed: renderObservedBand({ observe: OFFERED }, TEXTS, false), useCaseModal: renderUseCaseModal({ ...OFFERED, useCases: USE_CASES }, undefined, MODAL_TEXTS) };
const playing = { ...offer, useCaseModal: renderUseCaseModal(OFFERED, 'Place an order', MODAL_TEXTS) };
// The columns of a row the act created, asked as the server asks them in the band of the Then that checks it.
const CHECKS_STATE = {
  type: 'state',
  line: 4,
  state: {
    session: 'preview',
    title: 'Create a definition',
    subject: 'Then the checkout of the order "o-1042" is recorded',
    recap: { lines: [{ text: 'A row holds these values', index: 0 }] },
    step: {
      kind: 'checks',
      id: 'observedColumns',
      label: 'Columns',
      question: 'Which columns does it check?',
      hint: 'Each with the value the run saw. A value the step writes becomes a parameter of the phrase; the others are checked as the run left them.',
      items: [
        { id: 'id', label: 'id', detail: 'chk-7f3a', note: 'made by the service: another run makes another one', checked: false },
        { id: 'order_id', label: 'order_id', detail: 'o-1042', checked: true },
        { id: 'status', label: 'status', detail: 'RECORDED', checked: false },
        { id: 'created_at', label: 'created_at', detail: '2026-10-18T10:00:05.000Z', note: 'a timestamp: another run gives another one', checked: false },
      ],
    },
    preview: { file: 'test/integration/steps/checkout.steps.ts', code: "Then.Fact(\n  'the checkout of the order {order:string} is recorded',\n).createdIn(\n  checkoutDb.tables.checkouts,\n  (created, { order }) => Asserts.contains(created, { order_id: order }),\n);" },
    finished: false,
    labels: { back: 'Back', cancel: 'Cancel', next: 'Next', finish: 'Create', ready: 'Ready to write', preview: 'Preview', filter: 'Filter', nothingMatches: 'Nothing matches', nothingDeclared: 'Nothing declared', changeAnswer: 'Change this answer', writeLater: 'Write it later' },
  },
};
// One item dropped at a time: enough for the gestures, which are what the preview tries.
const variants: [string, ReadonlyMap<string, number>][] = [created, published, realm].flatMap((item) => [1, 2, 4, 5].map((line): [string, ReadonlyMap<string, number>] => [`${item.id}@${line}`, new Map([[item.id, line]])]));
for (const [key, assignments] of variants) states[key] = composed(assignments);

const host = `({
  assignments: new Map(),
  key() { return [...this.assignments].sort().map(([item, line]) => item + '@' + line).join(',') || 'none'; },
  postMessage(message) {
    console.log('postMessage', JSON.stringify(message));
    window.postedMessages = [...(window.postedMessages || []), message];
    if (message.type === 'assign') this.assignments.set(message.item, message.line);
    if (message.type === 'unassign') this.assignments.delete(message.item);
    if (message.type === 'ready') window.postMessage({ type: 'scenario', text: ${JSON.stringify(SCENARIO)} }, '*');
    const offered = location.search.includes('playing') ? ${JSON.stringify(playing)} : ${JSON.stringify(offer)};
    const state = location.search.includes('offer') && message.type === 'ready' ? offered : ${JSON.stringify(states)}[this.key()];
    if (['ready', 'assign', 'unassign'].includes(message.type) && state) window.postMessage(state, '*');
    if (location.search.includes('checks') && message.type === 'ready') setTimeout(() => window.postMessage(${JSON.stringify(CHECKS_STATE)}, '*'), 200);
    // A run played by the stand-in: the environment, each step as it goes, then a success, or a failure with \`&fail\`.
    if (message.type === 'observe') {
      const say = (event, after) => setTimeout(() => window.postMessage(event, '*'), after);
      const steps = ${JSON.stringify(SCENARIO.split('\n').slice(1).map((line) => line.trim().replace(/^(Given|When|Then|And) /, '')))};
      say({ type: 'runEvent', event: { kind: 'environment', message: 'Reusing the kept environment.' } }, 300);
      steps.forEach((text, index) => {
        say({ type: 'runEvent', event: { kind: 'step', index, total: steps.length, text, status: 'running' } }, 700 + index * 700);
        const failing = location.search.includes('fail') && index === 2;
        say({ type: 'runEvent', event: { kind: 'step', index, total: steps.length, text, status: failing ? 'failed' : 'passed', durationMs: 400 + index * 90, ...(failing ? { message: 'Kafka is unreachable on localhost:9094' } : {}) } }, 1100 + index * 700);
      });
      const end = location.search.includes('fail')
        ? { type: 'runEnded', ok: false, cause: 'Kafka is unreachable on localhost:9094', action: 'Start the environment again: semantic-cucumber env up', details: ['broker transport failure', 'all broker connections are down'] }
        : { type: 'runEnded', ok: true };
      say(end, 1200 + steps.length * 700);
      if (!location.search.includes('fail')) say(${JSON.stringify(states)}.none, 1500 + steps.length * 700);
    }
    if (message.type === 'newStep') {
      const text = document.getElementById('scenario').value + '\\n    And ' + message.phrase;
      window.postMessage({ type: 'scenario', text }, '*');
      window.postMessage({ type: 'select', start: text.length - message.phrase.length, end: text.length }, '*');
    }
  },
  getState: () => undefined,
  setState: () => {},
})`;

const page = composerPage(
  { cspSource: "'self'", codiconsHref: 'codicon.css', nonce: 'preview' },
  {
    lead: 'Each step becomes a box as you type; a step no definition matches can be filled.',
    scenario: 'Scenario',
    leftToWrite: 'Left to write',
    newScenario: 'New scenario',
    writeNow: 'Write it now',
    loading: 'Drawing the Box…',
    marks: { done: 'Done', partial: 'Left to write: see the list beside', fill: 'To fill: click its box', migrate: 'Plain step: click its box to migrate it' },
  },
)
  .replace('acquireVsCodeApi()', host)
  .replace('<style>', `<style>${DARK_MODERN}`);

mkdirSync(out, { recursive: true });
for (const file of ['codicon.css', 'codicon.ttf']) cpSync(`node_modules/@vscode/codicons/dist/${file}`, join(out, file));
writeFileSync(join(out, 'composer.html'), page);
console.log(join(out, 'composer.html'));
