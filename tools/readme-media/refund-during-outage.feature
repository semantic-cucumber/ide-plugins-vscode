Feature: Refund an order while the payment provider is down

  Background:
    Given Alice is a customer
    And Sam is a support agent

  Scenario: Support refunds a cancelled order
    Given Alice paid the order "o-6", since cancelled
    And the payment provider is unavailable
    When Sam refunds the order "o-6"
    Then Sam receives 200
    And the order "o-6" is refunded
