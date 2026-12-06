Feature: What the last run found

  Background:
    Given Alice is a customer

  Scenario: An order placed is answered 202
    Given the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 202

  Scenario: The payment provider is mocked for an order that never pays
    Given the catalog sells "mug-blue" at 12.90
    And inventory can reserve the stock
    And the payment provider is unavailable
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 201
