
      import { initSemantics } from '@semantic-cucumber/cucumber';
      import { Customer, Merchandiser } from './actors';
      initSemantics({ actors: { customer: Customer, merchandiser: Merchandiser, 'guest shopper': GuestShopper } });
    