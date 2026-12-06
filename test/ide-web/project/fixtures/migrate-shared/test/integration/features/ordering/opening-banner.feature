Feature: The banner of the shop

  Scenario: A customer lists their orders under the banner of the shop
    Given Alice is a customer
    And the shop is open
    And the shop shows its banner
    When Alice lists their orders
    Then Alice is shown no order
