import { When } from '@semantic-cucumber/cucumber';

When.ActorPerforms('{actor} books a delivery slot', ({ actor }) =>
  actor.performs(
  ),
);
