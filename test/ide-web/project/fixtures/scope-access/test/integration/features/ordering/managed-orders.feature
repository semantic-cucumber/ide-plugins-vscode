Feature: Hiding the orders one may manage

  Background:
    Given Alice is a customer

  Scenario: Alice hides an order of Bob, whose orders she may manage
    Given an order "o-4" placed by "Bob"
    And Alice may manage the orders of "Bob"
    When Alice hides the order "o-4"
    Then Alice receives 204

  Scenario: Alice may manage the orders of Carol, not the order of Bob she hides
    Given an order "o-5" placed by "Bob"
    And Alice may manage the orders of "Carol"
    When Alice hides the order "o-5"
    Then Alice receives 204
