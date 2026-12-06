Feature: Inventory asked for the stock

  Scenario: Placing an order asks inventory for the stock
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "mug-blue"
    Then inventory is asked for the stock
