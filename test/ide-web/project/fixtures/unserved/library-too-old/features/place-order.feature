Feature: Placing an order

  Scenario: A customer places an order
    Given Alice is a customer
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 201
