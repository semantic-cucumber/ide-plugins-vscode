
      import { JournalObservable } from '@semantic-cucumber/system';
      class LiveOrders extends JournalObservable<string> {}
      export const liveOrders = new LiveOrders();
      export const notASystem = new Map();
    