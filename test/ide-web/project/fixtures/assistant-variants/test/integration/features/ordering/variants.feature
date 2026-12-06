Feature: Steps the assistant is asked to define

  Scenario: Alice orders a mug
    Given Alice is a customer
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 201

  Scenario: Alice orders while the services around the order fail
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory cannot reserve 3 units of "mug-blue" for Alice this week
    And the shipping service is unavailable
    And the order "o-9" has no owner
    When Alice places an order of 3 "mug-green"
    Then inventory is never asked to reserve the stock
    And the order "o-9" is shipped

  Scenario: A stranger orders
    When a stranger places an order of 3 "mug-green"
    Then the stranger receives 201
