Feature: Orders

  Background:
    Given nothing special

  Scenario: A customer lists their orders
    When a customer lists the orders
    Then the customer receives 200

  Scenario: A merchandiser lists the orders
    When a merchandiser lists the orders

  Scenario: A customer deletes an order
    When a customer deletes the order "42"
    Then the order "42" is archived

  Scenario: Marie lists the orders
    When Marie lists the orders

  Scenario: A merchandiser closes the shipments of a customer
    When a merchandiser closes every ongoing shipment of a customer

  Scenario: A customer sees only their own shipments
    Given a shipment "s-1" on order "O1"
    And a closed shipment "s-2" for the customer's account
    And the following orders exist for another customer
      | orderId | total |
      | O8      | 120   |
      | O9      | 45    |
    And the following warehouses exist for another customer
      | warehouseId |
      | W1          |
    And a closed shipment "s-3" for the customer's account
    When a customer lists the orders

  Scenario: A legacy scenario
    Given the clock is frozen
    And nobody wrote this step
