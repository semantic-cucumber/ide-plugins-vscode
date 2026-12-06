
      import { Systems, table } from '@semantic-cucumber/system';
      class BaseOrdersDb extends Systems.SqlDatabase.with({ name: 'db:orders', tables: { orders: table('orders', { key: 'id' }) } }) {}
      export class OrdersDb extends BaseOrdersDb {}
      export const ordersDb = new OrdersDb();
    