Feature: The Box of a scenario

  Above a scenario the last run played, a lens opens its Box: the scenario as the run measured it,
  the actor at the top with the status it got, the inputs on the left, the use case in the centre,
  the outputs on the right. The scenario unfolds its steps and their outcome, every card leads to
  the code, and the Box switches to the sequence of the calls when the application ran under
  OpenTelemetry.

  Scenario: The Box shows the run around the use case of its scenario
    When an author opens the Box of the first scenario of "test/integration/features/ordering/place-order.feature"
    Then the Box shows:
      | part     | name             |
      | actor    | Customer         |
      | status   | 201              |
      | input    | catalog:products |
      | use case | Place an order   |
      | output   | db:orders        |

  Scenario: The Box unfolds the steps of its scenario
    When an author unfolds the steps of the Box of the first scenario of "test/integration/features/ordering/place-order.feature"
    Then the Box lists the 10 steps of its scenario, from "Alice is a customer" to 'inventory is asked to reserve 2 "mug-blue" for Alice'

  Scenario: The Box of a failed scenario says which step failed, and why
    When an author unfolds the steps of the Box of the first scenario of "test/integration/features/ordering/run-findings.feature"
    Then the Box marks the step "Alice receives 202" failed, saying the actor received "201"

  Scenario Outline: A card of the Box leads to its declaration
    When an author follows the card "<card>" of the Box of the first scenario of "test/integration/features/ordering/place-order.feature"
    Then the editor shows "<file>" at "<declaration>"

    Examples:
      | card           | file              | declaration                      |
      | Customer       | customer.actor.ts | export class Customer   |
      | Place an order | use-cases.ts      | export const placeOrder |
      | db:orders      | orders.db.ts      | export const ordersDb   |

  Scenario: The sequence shows the calls of the use case in the order they were made
    When an author opens the sequence of the first scenario of "test/integration/features/ordering/place-order.feature"
    Then the sequence shows "Read a product", then "Reserve the stock of an order"

  Scenario: A run outside OpenTelemetry has no sequence, and the Box says how to get one
    When an author opens the sequence of the first scenario of "test/integration/features/ordering/run-findings.feature"
    Then the Box draws no sequence, and says to set "sequenceTrace"

  Scenario: Escape closes the Box
    When an author presses Escape in the Box of the first scenario of "test/integration/features/ordering/place-order.feature"
    Then the Box no longer shows

  Scenario: The Box of a failed scenario shows the status the actor got
    When an author opens the Box of the first scenario of "test/integration/features/ordering/run-findings.feature"
    Then the Box shows:
      | part   | name |
      | status | 201  |

  Scenario: The Box shows an output the run produced as produced
    When an author opens the Box of the first scenario of "test/integration/features/ordering/run-findings.feature"
    Then the Box shows the output "inventory:reservations" once, as produced

  Scenario: The Box says how each step of its scenario went, a step that passed included
    When an author unfolds the steps of the Box of the first scenario of "test/integration/features/ordering/run-findings.feature"
    Then the Box says the step 'Alice orders 2 units of "mug-blue"' passed
