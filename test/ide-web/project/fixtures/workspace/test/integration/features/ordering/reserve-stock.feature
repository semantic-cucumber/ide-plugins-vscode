Feature: Reserving the stock

  Scenario: Inventory cannot reserve the stock, the order stays placed
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory cannot reserve the stock
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 201
