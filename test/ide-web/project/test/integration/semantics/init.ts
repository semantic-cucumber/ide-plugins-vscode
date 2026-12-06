import { Actors, initSemantics } from '@semantic-cucumber/cucumber';
import { infra } from './browser';
import { Workbench } from './pages/workbench.page';

initSemantics({
  actors: { author: Actors.Anonymous },
  pages: [Workbench],
  infra,
});
