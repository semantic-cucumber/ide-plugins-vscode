Feature: What orders keeps and announces of an order

  Scenario: An order cancelled is archived
    Given Alice is a customer
    And Alice has an order "o-1" that is "CONFIRMED"
    And inventory can release the stock
    When Alice cancels the order "o-1"
    Then the order "o-1" is now archived

  Scenario: An order placed is announced to the other services
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "mug-blue"
    Then orders announces that the order is placed
