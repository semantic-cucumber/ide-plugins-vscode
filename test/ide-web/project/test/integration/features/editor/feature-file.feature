Feature: What the editor shows in a feature file

  In a feature file, the editor says what each step does, names the use case each scenario tests,
  shows the case the last run judged, dims the steps not migrated yet, and lists the problems.

  Scenario: Hovering a check names the system it reads and the part it checks
    When an author hovers the step 'an order of 2 "mug-blue" is recorded for Alice as "CONFIRMED"' of "test/integration/features/ordering/place-order.feature"
    Then the hover reads:
      | text                    |
      | Fact check              |
      | db:orders               |
      | table orders · created  |

  Scenario: Hovering an act names the use case it plays and its routes
    When an author hovers the step 'Alice orders 2 units of "mug-blue"' of "test/integration/features/ordering/place-order.feature"
    Then the hover reads:
      | text             |
      | played by Alice  |
      | Place an order   |
      | POST /orders     |
      | POST /api/orders |

  Scenario: The lens above a scenario leads to the use case it tests
    When an author follows the lens "▶ Place an order" of "test/integration/features/ordering/place-order.feature"
    Then the editor shows "use-cases.ts" at "export const placeOrder"

  Scenario: A scenario the last run played ends with the case it tested
    When an author opens the feature "test/integration/features/ordering/place-order.feature"
    Then the line of the scenario "The stock is reserved, the order is confirmed" ends with the badge "✓ nominal"

  Scenario: A scenario that failed in the last run says so in its badge
    When an author opens the feature "test/integration/features/ordering/run-findings.feature"
    Then the line of the scenario "An order placed is answered 202" ends with a badge saying it failed, without a tick

  Scenario: A step not migrated yet is dimmed, and the status bar counts the semantic steps
    When an author opens the feature "test/integration/features/ordering/opening-hours.feature"
    Then the step "the shop is open" is dimmed, and the step "inventory can reserve the stock" is not
    And the status bar says "5/6 semantic"

  Scenario: An actor named in a step is coloured
    When an author opens the feature "test/integration/features/ordering/place-order.feature"
    Then the name "Alice" in the step 'Alice orders 2 units of "mug-blue"' is coloured apart from the rest of the step

  Scenario: A step no definition reads is underlined, and listed in the Problems panel
    When an author looks at the problems of "test/integration/features/ordering/reserve-stock.feature"
    Then the step "inventory cannot reserve the stock" is underlined as a problem
    And the Problems panel lists "No step definition matches this step" at line 6 of "reserve-stock.feature"

  Scenario: A failure the last run put down and never met is a problem on the step that puts it down
    When an author looks at the problems of "test/integration/features/ordering/run-findings.feature"
    Then the step "the payment provider is unavailable" is underlined as a problem
    And the Problems panel lists "never met" at line 15 of "run-findings.feature"


  Scenario: A step leads to its definition
    When an author goes to the definition of the step 'Alice orders 2 units of "mug-blue"' of "test/integration/features/ordering/place-order.feature"
    Then the editor shows "ordering.steps.ts" at "'(the ){actor} orders {quantity:int} unit(s) of {sku:string}'"

  Scenario: A step written with a semantic operation leads to its definition
    When an author goes to the definition of the step "Alice receives 201" of "test/integration/features/ordering/place-order.feature"
    Then the editor shows "ordering.steps.ts" at "Then.HttpStatus('(the ){actor} receives {int}')"

  Scenario: An actor type in a step leads to its class
    When an author goes to the definition of "customer" in the step "Alice is a customer" of "test/integration/features/ordering/place-order.feature"
    Then the editor shows "customer.actor.ts" at "export class Customer"

  Scenario: The completion proposes the phrases of the keyword, with the system each sets up
    When an author starts a "Given" after the step "Alice is a customer" of "test/integration/features/ordering/place-order.feature", on a copy "completion" of the project, and asks for the completion
    Then the completion proposes "the catalog sells", labelled "catalog"
    And the completion proposes no phrase of a When, such as "lists their orders"

  Scenario: A step two definitions read and a second When are listed among the problems
    When an author looks at the problems of "test/integration/features/ordering/order-twice.feature", on a copy "analysis-problems" of the project
    Then the Problems panel lists "step definitions match this step" at line 5 of "order-twice.feature"
    And the Problems panel lists "second When" at line 8 of "order-twice.feature"

  Scenario: An effect the last run saw and no step checks is a problem on its scenario
    When an author looks at the problems of "test/integration/features/ordering/run-findings.feature"
    Then the Problems panel lists "inventory:reservations" at line 12 of "run-findings.feature"

  Scenario: A scenario moved since the last run keeps its run
    When an author opens the feature "test/integration/features/ordering/hide-order.feature" on a copy "moved-renamed" of the project
    Then the line of the scenario "A visitor cannot hide an order" ends with a badge
    And the lens above "Scenario: A visitor cannot hide an order" reads "Box"

  Scenario: A scenario renamed since the last run has no run until the next one
    When an author opens the feature "test/integration/features/ordering/hide-order.feature" on a copy "moved-renamed" of the project
    Then the line of the scenario "The customer hides their order" ends with a badge
    And the line of the scenario "Hiding someone else's order changes nothing" ends with no badge
    And no lens above "Scenario: Hiding someone else's order changes nothing" reads "Box"

  Scenario: Hovering a step lists the steps that touch the same part of the same system
    When an author hovers the step 'the catalog sells "mug-blue" at 12.90' of "test/integration/features/ordering/place-order.feature"
    Then the hover reads:
      | text                        |
      | the catalog no longer sells |
