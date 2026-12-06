Feature: A Scenario Outline in the editor

  An Outline plays once per example row. The editor reads it as the scenarios play it: a Box per
  example row once a run has played it, the Problems panel judging a step by its rows, and the
  assistant drawing a phrase from one row, warning when the other rows would stay unread.

  Scenario: Each example row the last run played has its Box
    When an author opens the feature "test/integration/features/access/anonymous-access.feature" in "storefront"
    Then the lens above "| the cart" reads "Box"
    And the lens above "| an order" reads "Box"
    And the lens above "| the account" reads "Box"
    And the lens above "| catalog management" reads "Box"

  Scenario: The Box of an example row is the run of that row
    When an author opens the Box of the example row "| an order" of "test/integration/features/access/anonymous-access.feature" in "storefront"
    Then the Box is the one of the scenario "A visitor asking for an order must sign in first"

  Scenario: A step of an Outline is judged by its example rows
    When an author looks at the problems of "test/integration/features/ordering/offers.feature", on a copy "outline" of the project
    Then the Problems panel lists 'the catalog no longer offers "mug-red" at 12.90' at line 5 of "offers.feature"

  Scenario: The assistant warns that a phrase drawn from one row leaves the others unread
    When an author answers the assistant on "inventory <refusal>" of "test/integration/features/ordering/offers.feature", on a copy "outline" of the project:
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | ordering.steps.ts        |
    Then the assistant says "inventory times out"
