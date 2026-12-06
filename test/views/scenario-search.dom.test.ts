// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import type { ScenarioSearchView } from '@semantic-cucumber/cucumber/lsp-protocol';

import { presentSearch, scenarioSearchPage } from '../../src/views/scenario-search-page';

const TEXTS = {
  needsRun: 'Needs a run: no run model found.',
  none: 'None here.',
  removeFilter: 'Remove this filter',
  restart: "Restart the project's server",
  valueWithNone: '{0}, no scenario',
  valueWithOne: '{0}, 1 scenario',
  valueWithMany: '{0}, {1} scenarios',
};
const LINK = { title: 'Open', command: 'vscode.open', arguments: ['features/orders/refund.feature'] };
const VIEW = {
  placeholder: 'Search names and steps',
  count: '2 of 3 scenarios',
  rankings: [],
  facets: [
    {
      group: 'useCase',
      label: 'Use case',
      enabled: true,
      values: [
        { value: 'refundOrder', label: 'Refund an order', count: 6, picked: false },
        { value: 'cancelOrder', label: 'Cancel an order', count: 1, picked: false },
        { value: 'shipOrder', label: 'Ship an order $&', count: 0, picked: false },
      ],
    },
  ],
  results: [
    { scenario: { text: 'A refund is paid back', link: LINK }, file: 'features/orders/refund.feature', reason: '9 steps · 4 systems · 1 actor', systems: [] },
    { scenario: { text: 'A cancelled order is not shipped' }, file: 'features/orders/cancel.feature', reason: '5 steps · 2 systems · 1 actor', systems: [] },
  ],
} as unknown as ScenarioSearchView;

let posted: unknown[];

beforeEach(() => {
  const page = scenarioSearchPage({ cspSource: 'vscode-resource:', codiconsHref: 'codicon.css', nonce: 'n0nce' }, TEXTS);
  document.body.innerHTML = /<body>([\s\S]*)<script/.exec(page)![1]!;
  posted = [];
  const vscode = { getState: () => undefined, setState: () => undefined, postMessage: (message: unknown) => posted.push(message) };
  new Function('acquireVsCodeApi', /<script nonce="n0nce">([\s\S]*)<\/script>/.exec(page)![1]!)(() => vscode);
  window.dispatchEvent(new MessageEvent('message', { data: { type: 'search', search: presentSearch(VIEW) } }));
});

const results = () => [...document.querySelectorAll('#results[role="list"] > [role="listitem"]')];

describe('the scenarios the search finds, as a screen reader hears them', () => {
  it('lists each as a button named by its scenario first, the reason of its rank told apart', () => {
    expect(results().map((result) => result.children.length)).toEqual([1, 1]);
    expect(results().map((result) => result.firstElementChild?.tagName)).toEqual(['BUTTON', 'BUTTON']);
    expect(results().map((result) => result.firstElementChild?.getAttribute('role'))).toEqual([null, null]);
    expect(results().map((result, index) => result.firstElementChild?.textContent?.startsWith(['A refund is paid back', 'A cancelled order is not shipped'][index]!))).toEqual([true, true]);
    expect(results().map((result) => result.firstElementChild?.getAttribute('title'))).toEqual(['9 steps · 4 systems · 1 actor', '5 steps · 2 systems · 1 actor']);
  });

  it('opens the scenario of the result pressed', () => {
    (results()[0]!.firstElementChild as HTMLButtonElement).click();

    expect(posted).toContainEqual({ type: 'command', command: LINK });
  });
});

describe('the values of a filter, as a screen reader hears them', () => {
  it('says each with its count apart, in the words given', () => {
    const values = [...document.querySelectorAll('details .values button')];

    expect(values.map((value) => value.getAttribute('aria-label'))).toEqual(['Refund an order, 6 scenarios', 'Cancel an order, 1 scenario', 'Ship an order $&, no scenario']);
  });
});

const DEFECTS_VIEW = {
  ...VIEW,
  facets: [
    ...VIEW.facets,
    {
      group: 'effect',
      label: 'Effect of the When',
      enabled: true,
      values: [
        { value: 'SqlDatabase', label: 'Writes in a database', count: 3, picked: true },
        { value: 'Mailbox', label: 'Sends a mail', count: 1, picked: false },
      ],
    },
  ],
  results: [
    {
      ...VIEW.results[0],
      reason: '1 failure · 2 stubs never called',
      defects: {
        count: 3,
        intention: 'failed',
        items: [
          { count: 1, label: 'failure', intention: 'failed' },
          { count: 2, label: 'stubs never called', intention: 'warning' },
        ],
      },
    },
  ],
} as unknown as ScenarioSearchView;

const showing = (view: ScenarioSearchView) => window.dispatchEvent(new MessageEvent('message', { data: { type: 'search', search: presentSearch(view) } }));

describe('the defects of a result ranked by them', () => {
  it('shows their total and lists each kind with its count, a failure in the tone of an error', () => {
    showing(DEFECTS_VIEW);
    const result = results()[0]!;

    expect(result.querySelector('.defect-count')?.textContent).toBe('3');
    expect([...result.querySelectorAll('.defects [role="listitem"]')].map((item) => [item.textContent, item.className, item.querySelector('strong')?.textContent])).toEqual([
      ['1 failure', 'failed', '1'],
      ['2 stubs never called', 'warning', '2'],
    ]);
  });

  it('keeps the name of the scenario alone, the total beside it', () => {
    showing(DEFECTS_VIEW);

    expect(results()[0]!.querySelector('.name')?.textContent).toBe('A refund is paid back');
  });
});

describe('the effects of the When beside the search box', () => {
  const effects = () => [...document.querySelectorAll('.searchline .effects button')];

  it('draws each as an icon a screen reader hears with its count, the one picked pressed', () => {
    showing(DEFECTS_VIEW);

    expect(effects().map((button) => [button.getAttribute('aria-label'), button.getAttribute('aria-pressed'), button.querySelector('.codicon')?.className])).toEqual([
      ['Writes in a database, 3 scenarios', 'true', 'codicon codicon-database'],
      ['Sends a mail, 1 scenario', 'false', 'codicon codicon-mail'],
    ]);
  });

  it('leaves them out of the folded filters', () => {
    showing(DEFECTS_VIEW);

    expect([...document.querySelectorAll('details summary')].map((summary) => summary.firstChild?.textContent)).toEqual(['Use case']);
  });

  it('asks the search again with the effect pressed', () => {
    showing(DEFECTS_VIEW);
    (effects()[1] as HTMLButtonElement).click();

    expect(posted.at(-1)).toMatchObject({ type: 'query', query: { filters: { effect: ['Mailbox'] } } });
  });
});
