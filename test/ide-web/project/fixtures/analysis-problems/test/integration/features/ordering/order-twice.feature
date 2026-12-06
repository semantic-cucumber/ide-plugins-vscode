Feature: Ordering twice in a scenario

  Scenario: A customer orders, then lists their orders
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "mug-blue"
    When Alice lists their orders
    Then Alice receives 200
