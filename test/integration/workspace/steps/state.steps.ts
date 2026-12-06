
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
    