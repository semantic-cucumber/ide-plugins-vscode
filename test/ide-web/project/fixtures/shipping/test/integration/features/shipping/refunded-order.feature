@use-case:stopShipment
Feature: Stop the shipment of a refunded order

  Scenario: An order cancelled before the hand-over stops its shipment
    Given a shipment "s-8" of the order "o-8" for "alice@demo-shop.test" is "TO_PREPARE" in "Paris"
    When orders announces that the order "o-8" of "alice@demo-shop.test" is cancelled
    Then the shipment "s-8" goes from "TO_PREPARE" to "CANCELLED"

  Scenario: An order refunded before the hand-over is not shipped
    Given a shipment "s-9" of the order "o-9" for "alice@demo-shop.test" is "TO_PREPARE" in "Paris"
    When orders announces that the order "o-9" of "alice@demo-shop.test" is refunded
    Then the shipment "s-9" goes from "TO_PREPARE" to "CANCELLED"
