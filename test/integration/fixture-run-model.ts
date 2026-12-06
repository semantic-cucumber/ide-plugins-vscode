/** A run model shaped as the library writes it (`report/execution.ts`), for the fixture project. */
export const RUN_MODEL = {
  project: 'fixture',
  scenarios: [
    {
      key: 'orders.feature:6|A customer lists their orders',
      scenario: 'A customer lists their orders',
      label: 'A customer lists their orders',
      feature: 'features/orders/orders.feature',
      line: 6,
      actors: ['customer'],
      roles: ['merchandiser'],
      actions: ['List the orders'],
      outcomes: ['200'],
      cases: ['nominal'],
      scope: { relation: 'inScope', reading: 'nominal' },
      inputs: [{ system: 'customers:profiles', family: 'partner', ops: ['Add an address'], failing: false }],
      effects: [],
      stateChanges: [{ system: 'db:orders', family: 'database', label: 'orders.updated', key: 'db:orders.orders.updated' }],
      absences: [],
      emittedEvents: [],
      gherkin: [
        { text: 'nothing special', role: 'context', semantic: false },
        { text: 'a customer lists the orders', role: 'action', semantic: true },
        { text: 'the customer receives 200', role: 'outcome', semantic: true },
      ],
    },
  ],
  actions: [
    {
      name: 'List the orders',
      constant: 'listOrders',
      cases: [
        { kind: 'nominal', expected: true, covered: true, applies: true, scenarios: 1 },
        { kind: 'malformed', expected: true, covered: false, applies: true, scenarios: 0 },
        { kind: 'unauthenticated', expected: true, covered: false, applies: true, scenarios: 0 },
        { kind: 'forbidden', expected: true, covered: false, applies: true, scenarios: 0 },
        { kind: 'notFound', expected: true, covered: false, applies: false, scenarios: 0 },
      ],
    },
  ],
  execution: {
    summary: { passed: 1, failed: 0, total: 1 },
    byScenario: {
      'orders.feature:6|A customer lists their orders': {
        status: 'failed',
        durationMs: 41.7,
        seededStates: [{ system: 'db:orders.orders / db:orders.orders.created', systemKey: 'db:orders.orders', change: { kind: 'entries', count: 2 }, samples: ['{"id":"O1"}'] }],
        consumedQueries: [{ system: 'customers:profiles:addAddress', systemKey: 'customers:profiles', change: { kind: 'entries', count: 1 }, samples: ['{"granted":true}'] }],
        requests: [{ method: 'GET', path: '/v1/orders', response: '{"status":200,"body":[{"id":"O1"}]}' }],
        silentEffects: [{ system: 'db:orders.audit', systemKey: 'db:orders.audit', change: { kind: 'countChange', delta: -1 }, samples: [] }],
        uncalledStubs: ['customers:profiles:addAddress'],
        steps: [
          { text: 'nothing special', status: 'passed' },
          { text: 'a customer lists the orders', status: 'passed' },
          { text: 'the customer receives 200', status: 'failed', message: 'expected 200, got 500' },
        ],
      },
    },
  },
};
