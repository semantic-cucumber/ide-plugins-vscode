import { Given } from '@cucumber/cucumber';

Given('the catalog sells {string} at {float}', function (sku: string, price: number) {
  return [sku, price];
});
