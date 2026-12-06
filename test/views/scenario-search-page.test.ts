import { describe, expect, it } from 'vitest';
import type { ScenarioSearchView } from '@semantic-cucumber/cucumber/lsp-protocol';

import { presentSearch, scenarioSearchPage } from '../../src/views/scenario-search-page';

const texts = { needsRun: 'Needs a run: no run model found.', none: 'None here.', removeFilter: 'Remove this filter', restart: "Restart the project's server", valueWithNone: '{0}, no scenario', valueWithOne: '{0}, 1 scenario', valueWithMany: '{0}, {1} scenarios' };
const page = scenarioSearchPage({ cspSource: 'vscode-resource:', codiconsHref: 'codicon.css', nonce: 'n0nce' }, texts);
const script = /<script nonce="n0nce">([\s\S]*)<\/script>/.exec(page)![1]!;

describe('the page of the scenario search', () => {
  it('runs only its own script, which compiles', () => {
    expect(page).toContain("script-src 'nonce-n0nce'");
    expect(() => new Function('acquireVsCodeApi', 'document', 'window', script)).not.toThrow();
  });

  it('keeps its query across reloads and asks the extension for each search', () => {
    expect(script).toContain('vscode.getState()');
    expect(script).toContain("vscode.postMessage({ type: 'query', query })");
  });

  it('says why no project is served, with a button that restarts the server', () => {
    expect(script).toContain("event.data.type === 'unserved'");
    expect(script).toContain("semanticCucumber.refresh");
    expect(script).toContain('"restart":"Restart the project\'s server"');
  });

  it('keeps a decorative icon out of what a screen reader announces, and names one that alone carries a meaning', () => {
    expect(script).toContain("const icon = (name, title) => element('i', title ? { class: 'codicon codicon-' + name, title, role: 'img', 'aria-label': title } : { class: 'codicon codicon-' + name, 'aria-hidden': 'true' });");
  });

  it('says in the words given what a facet off or empty means', () => {
    expect(script).toContain('"needsRun":"Needs a run: no run model found."');
  });
});

describe('a search as the page draws it', () => {
  const view: ScenarioSearchView = {
    placeholder: 'Search names and steps',
    count: '1 of 3 scenarios',
    rankings: [],
    facets: [],
    results: [
      {
        scenario: { text: 'A customer lists their orders' },
        file: 'features/orders/orders.feature',
        reason: '3 steps',
        badge: { text: '✓ nominal', intention: 'passed' },
        systems: [{ name: 'ordersDb', kind: 'SqlDatabase', kindLabel: 'SQL database' }, { name: 'liveOrders', kind: 'Unknown', kindLabel: 'Unknown' }],
      },
    ],
  };

  it('gives each system of a result the icon of its family, named on hover', () => {
    expect(presentSearch(view).results[0]!.systems).toEqual([
      { icon: 'database', title: 'ordersDb — SQL database' },
      { icon: 'symbol-misc', title: 'liveOrders — Unknown' },
    ]);
  });

  it('keeps the rest of the view as the server gave it', () => {
    expect(presentSearch(view)).toMatchObject({ count: '1 of 3 scenarios', results: [{ scenario: { text: 'A customer lists their orders' }, badge: { text: '✓ nominal', intention: 'passed' } }] });
  });
});
