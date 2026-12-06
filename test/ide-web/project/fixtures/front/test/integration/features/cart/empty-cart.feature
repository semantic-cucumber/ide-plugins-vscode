Feature: An emptied cart

  Scenario: Removing the only line of the cart says the cart is empty
    Given the customer is signed in
    And the customer has previously put 2 "Desk lamp" at "24.00" in their cart
    When the customer removes "Desk lamp" from their cart
    Then the cart says it is empty
