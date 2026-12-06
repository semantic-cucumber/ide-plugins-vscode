Feature: Ordering while the shop is open

  Scenario: A customer orders while the shop is open
    Given Alice is a customer
    And the shop is open
    And the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 201
