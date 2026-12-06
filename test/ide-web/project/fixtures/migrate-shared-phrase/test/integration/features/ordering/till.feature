Feature: The till of the shop

  Scenario: A customer orders at a till that is ready
    Given Alice is a customer
    And the till is "ready"
    When Alice lists their orders
    Then Alice is shown no order

  Scenario: A customer orders at a till that is counted
    Given Alice is a customer
    And the till is "counted"
    When Alice lists their orders
    Then Alice is shown no order
