import { Given } from '@cucumber/cucumber';

Given(/^the shop opens at "([^"]*)"$/, function (hour: string) {
  return hour;
});

Given('the shop is open', function () {
  return undefined;
});
