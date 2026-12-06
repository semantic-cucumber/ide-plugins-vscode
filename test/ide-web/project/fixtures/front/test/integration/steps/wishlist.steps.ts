import { When } from '@semantic-cucumber/cucumber';

When.ActorPerforms('the {customer} adds {name:string} to their wishlist', ({ customer, name }) => customer.performs(addToWishlist, { name }));
