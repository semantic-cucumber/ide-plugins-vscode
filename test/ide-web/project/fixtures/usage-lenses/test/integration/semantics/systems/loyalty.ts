import { Operation, Systems } from '@semantic-cucumber/system';

const creditThePointsOfAnOrder = Operation.command({
  description: 'Credit the points of an order',
  match: { method: 'POST', path: '/points' },
});

/** The loyalty programme, which credits the points an order earns. */
export const loyalty = Systems.ExternalAPI.create({
  backend: 'loyalty',
  name: 'points',
  operations: {
    creditPoints: creditThePointsOfAnOrder,
  },
});
