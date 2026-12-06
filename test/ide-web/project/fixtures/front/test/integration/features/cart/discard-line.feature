Feature: A line discarded from the cart

  Scenario: Removing the only line of the cart empties it
    Given the customer is signed in
    And the customer has previously put 2 "Desk lamp" at "24.00" in their cart
    When the customer removes "Desk lamp" from their cart
    Then the cart is empty

  Scenario: Discarding the only line of the cart empties it
    Given the customer is signed in
    And the customer has previously put 2 "Desk lamp" at "24.00" in their cart
    When the customer discards "Desk lamp" from their cart
    Then the cart is empty
