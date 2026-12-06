Feature: What an author relies on in the panels of the editor

  Behaviours the panels owe every author, a screen reader user included, and that they do not
  hold yet: each scenario says what should be.

  Scenario: A screen reader hears a file the assistant will write as a button
    When an author answers the assistant on "inventory cannot reserve the stock" of "test/integration/features/ordering/reserve-stock.feature":
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | ordering.steps.ts        |
    Then a screen reader hears the file "ordering.steps.ts" the assistant will write as a button it can press

  Scenario: A screen reader hears each result of the search by its scenario
    When an author looks at the scenarios of the view "All"
    Then a screen reader hears each result of the search by the name of its scenario

  Scenario: The case checklist of a use case with two routes tells their cases apart
    When an author opens the file "test/integration/semantics/domains/ordering/use-cases.ts"
    Then the case checklist above "current: {" names each of its cases once
    And the case checklist above "legacy: {" names each of its cases once

  Scenario: Migrating a step of a file that imports Then from Cucumber never writes a check the file cannot call
    When an author migrates "inventory is asked for the stock" of "test/integration/features/ordering/stock-asked.feature" on a copy "migrate-cucumber-import" of the project, then looks at "stock-asked.steps.ts", answering:
      | answer               |
      | An API was called    |
      | It happened          |
      | inventory            |
      | reserveStock         |
      | That's all           |
      | stock-asked.steps.ts |
    Then the editor shows "stock-asked.steps.ts", which calls Then.Fact only with Then imported from the library

  Scenario: Hovering a When that receives an event names the event and the use case it triggers
    When an author hovers the step 'orders announces that the order "o-1" of "alice@demo-shop.test" is cancelled' of "test/integration/features/shipping/cancelled-order.feature" in "shipping"
    Then the hover reads:
      | text                                   |
      | triggered by OrderCancelled            |
      | OrderCancelled                         |
      | Stop the shipment of a cancelled order |

  Scenario: The Box of a scenario of a front shows the storage its use case writes and its Then reads
    When an author opens the Box of the first scenario of "test/integration/features/cart/cart.feature" in "storefront"
    Then the Box shows:
      | part   | name         |
      | output | storage:shop |

  Scenario: An example row no run played has no Box
    When an author opens the feature "test/integration/features/access/anonymous-access.feature" in "storefront-one-row-unplayed"
    Then the lens above "| the cart" reads "Box"
    And no lens above "| an order" reads "Box"

  Scenario: The ways of a use case offered to a When say the endpoint each one calls
    When an author answers the assistant on 'Alice places an order of 3 "mug-green"' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer                  |
      | An actor does something |
      | placeOrder              |
    Then the assistant asks "Through which trigger?"
    And the assistant says "POST /api/orders"
