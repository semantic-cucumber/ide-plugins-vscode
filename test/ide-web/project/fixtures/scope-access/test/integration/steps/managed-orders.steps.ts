import { Given } from '@semantic-cucumber/cucumber';

Given.ActorHasAccessToScope('{customer} may manage the orders of {owner:scope}', ({ customer, owner }) => customer.mayManageOrdersOf(owner));
