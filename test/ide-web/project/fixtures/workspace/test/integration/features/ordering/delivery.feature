Feature: Delivering an order

  Scenario: The shipping service schedules the delivery of an order placed
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    When Alice orders 2 units of "mug-blue"
    Then the shipping service is asked to schedule the delivery of the order "A-1"

  Scenario: A customer reads no order placed by someone else
    Given Alice is a customer
    And an order placed by another customer
    When Alice lists their orders
    Then Alice is shown no order
