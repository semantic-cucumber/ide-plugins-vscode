Feature: Scenarios an event triggers

  In a service that receives events, a scenario names by its tag the use case the event triggers.
  The editor names it above the scenario, the Box puts the event received at the top, and the
  assistant asks a When whether an actor acts or the application receives an event.

  Scenario: The lens above a scenario an event triggers names its use case
    When an author opens the feature "test/integration/features/shipping/cancelled-order.feature" in "shipping"
    Then the editor names the use case "Stop the shipment of a cancelled order" above a scenario

  Scenario: The Box of a scenario an event triggers shows the event received at the top
    When an author opens the Box of the first scenario of "test/integration/features/shipping/cancelled-order.feature" in "shipping"
    Then the Box shows:
      | part     | name                                   |
      | event    | OrderCancelled                         |
      | use case | Stop the shipment of a cancelled order |
      | output   | db:shipments                           |

  Scenario: A stub the last run never called is a problem on the step that stubs it
    When an author looks at the problems of "test/integration/features/shipping/cancelled-order.feature" in "shipping"
    Then the Problems panel lists "never called" at line 10 of "cancelled-order.feature"

  Scenario: The assistant asks a When whether an actor acts or the application receives an event
    When an author answers the assistant on 'orders announces that the order "o-9" of "alice@demo-shop.test" is refunded' of "test/integration/features/shipping/refunded-order.feature" in "shipping":
      | answer |
    Then the assistant offers:
      | answer                            |
      | An actor does something           |
      | The application receives an event |

  Scenario: An event received is chosen among those the project declares, or declared on the way
    When an author answers the assistant on 'orders announces that the order "o-9" of "alice@demo-shop.test" is refunded' of "test/integration/features/shipping/refunded-order.feature" in "shipping":
      | answer                            |
      | The application receives an event |
    Then the assistant offers:
      | answer         |
      | orderCancelled |
      | orderConfirmed |
      | New event…     |
