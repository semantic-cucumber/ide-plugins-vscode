
      import { When, Then } from '@semantic-cucumber/cucumber';
      When.ActorPerforms('(a ){actor} lists the orders', ({ actor }) => actor.performs(listOrders, {}));
      When.ActorPerforms('(a ){actor} deletes the order {id:string}', ({ actor, id }) => actor.performs(deleteOrder, { id }));
      When.ActorPerforms('(a ){who:actor} closes every ongoing shipment of a customer', ({ who }) => who.performs(closeEveryOngoing, { customerId: 'x' }))
        .via('cron');
      Then.HttpStatus('the {actor} receives {int}');
    