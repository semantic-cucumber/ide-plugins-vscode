import { When } from '@semantic-cucumber/cucumber';

When.ActorPerforms('{actor} books a delivery slot for the order {orderId:string}', ({ actor, orderId }) => actor.performs(bookADeliverySlot, { orderId }));
