import { Given } from '@semantic-cucumber/cucumber';
import { inventory } from '../semantics/systems/inventory';

Given.State('the warehouse is closed').applyIn(inventory, (inventory) => inventory.unavailable());
