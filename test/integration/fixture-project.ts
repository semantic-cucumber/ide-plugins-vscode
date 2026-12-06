/** A file of the project, its path under `/p/`. */
export interface ProjectFile {
  readonly path: string;
  readonly text: string;
}

/** A small project shaped like a real semantic-cucumber corpus. */
export const SOURCES: ProjectFile[] = [
  {
    path: '/p/semantics/actors.ts',
    text: `
      import { Actors } from '@semantic-cucumber/cucumber';
      export class Customer extends Actors.Human {}
      export class Merchandiser extends Actors.Human {}
    `,
  },
  {
    path: '/p/semantics/init.ts',
    text: `
      import { initSemantics } from '@semantic-cucumber/cucumber';
      import { Customer, Merchandiser } from './actors';
      initSemantics({ actors: { customer: Customer, merchandiser: Merchandiser, 'guest shopper': GuestShopper } });
    `,
  },
  {
    path: '/p/semantics/domains/orders/use-cases.ts',
    text: `
      import { UseCases } from '@semantic-cucumber/cucumber';
      export const listOrders = UseCases.create({
        description: 'List the orders',
        http: {
          route: { method: 'GET', path: '/v1/orders' },
          access: 'authenticated',
          exec: (http, { query = '' }: { query?: string }) => http.call({ query }),
        },
      });
      export const deleteOrder = UseCases.create({
        description: 'Delete an order',
        http: {
          route: { v1: { method: 'DELETE', path: '/v1/orders/:id' }, v2: { method: 'DELETE', path: '/v2/orders/:id' } },
          access: 'authenticated',
          exec: (http, { id }: { id: string }) => http.call({ params: { id } }),
        },
      });
      export const archiveOrder = UseCases.create({
        description: 'Archive an order',
        http: {
          route: { current: { method: 'POST', path: '/v2/orders/archive' }, legacy: { path: '/v1/archive', method: 'POST' } },
          access: 'authenticated',
          exec: (http) => http.call(),
        },
      });
      export const closeEveryOngoing = UseCases.create({
        description: 'Close every ongoing shipment of a customer',
        http: {
          route: { method: 'POST', path: '/v1/shipments/close' },
          access: 'authenticated',
          exec: (http, { customerId }: { customerId: string }) => http.call(),
        },
      });
    `,
  },
  {
    path: '/p/semantics/domains/orders/views/orders.db.ts',
    text: `
      import { Systems, table } from '@semantic-cucumber/system';
      class BaseOrdersDb extends Systems.SqlDatabase.with({ name: 'db:orders', tables: { orders: table('orders', { key: 'id' }) } }) {}
      export class OrdersDb extends BaseOrdersDb {}
      export const ordersDb = new OrdersDb();
    `,
  },
  {
    path: '/p/semantics/systems/customers.ts',
    text: `
      import { Systems } from '@semantic-cucumber/system';
      export const customers = Systems.ExternalAPI.create({ backend: 'customers', name: 'profiles', operations: { addAddress } });
    `,
  },
  {
    path: '/p/semantics/domains/orders/views/liveOrders.ts',
    text: `
      import { JournalObservable } from '@semantic-cucumber/system';
      class LiveOrders extends JournalObservable<string> {}
      export const liveOrders = new LiveOrders();
      export const notASystem = new Map();
    `,
  },
  {
    path: '/p/steps/state.steps.ts',
    text: `
      import { Given, Then } from '@semantic-cucumber/cucumber';
      Then.SideEffect('the order {id:string} is archived', ordersDb.tables.orders.updated);
      Then.State('no order is left', ordersDb, () => {});
      Given.State('customers adds the address', customers.addAddress, () => {});
      Given.State('a shared order exists').applyIn(ordersDb, () => {}).applyIn(liveOrders, () => {});
      Then.OperationRequested('the address is added', addAddress);
      Given.ResourceInScope('a shipment {shipmentId:resource} on order {orderId:scope}').applyIn(ordersDb, (db, { shipmentId, orderId }) => db.seed(shipmentId, orderId));
      Given.ResourceInScope("a closed shipment {shipmentId:resource} for the customer's account", "the customer's account").applyIn(ordersDb, (db, { shipmentId }) => db.seed(shipmentId));
      Given.ResourceInScope('the following orders exist for another customer', 'another customer').applyIn(ordersDb, async (db, { table }) => {
        await db.insert(table);
        return table.hashes().map((row) => row.orderId);
      });
      Given.ResourceInScope('the following warehouses exist for another customer', 'another customer').applyIn(ordersDb, async (db, { table }) => idsOf(table));
    `,
  },
  {
    path: '/p/steps/legacy.steps.ts',
    text: `
      import { Given } from '@cucumber/cucumber';
      Given('the clock is frozen', () => {});
    `,
  },
  {
    path: '/p/steps/orders.steps.ts',
    text: `
      import { When, Then } from '@semantic-cucumber/cucumber';
      When.ActorPerforms('(a ){actor} lists the orders', ({ actor }) => actor.performs(listOrders, {}));
      When.ActorPerforms('(a ){actor} deletes the order {id:string}', ({ actor, id }) => actor.performs(deleteOrder, { id }));
      When.ActorPerforms('(a ){who:actor} closes every ongoing shipment of a customer', ({ who }) => who.performs(closeEveryOngoing, { customerId: 'x' }))
        .via('cron');
      Then.HttpStatus('the {actor} receives {int}');
    `,
  },
];

export const FEATURES: ProjectFile[] = [
  {
    path: '/p/features/orders/orders.feature',
    text: `Feature: Orders

  Background:
    Given nothing special

  Scenario: A customer lists their orders
    When a customer lists the orders
    Then the customer receives 200

  Scenario: A merchandiser lists the orders
    When a merchandiser lists the orders

  Scenario: A customer deletes an order
    When a customer deletes the order "42"
    Then the order "42" is archived

  Scenario: Marie lists the orders
    When Marie lists the orders

  Scenario: A merchandiser closes the shipments of a customer
    When a merchandiser closes every ongoing shipment of a customer

  Scenario: A customer sees only their own shipments
    Given a shipment "s-1" on order "O1"
    And a closed shipment "s-2" for the customer's account
    And the following orders exist for another customer
      | orderId | total |
      | O8      | 120   |
      | O9      | 45    |
    And the following warehouses exist for another customer
      | warehouseId |
      | W1          |
    And a closed shipment "s-3" for the customer's account
    When a customer lists the orders

  Scenario: A legacy scenario
    Given the clock is frozen
    And nobody wrote this step
`,
  },
];
