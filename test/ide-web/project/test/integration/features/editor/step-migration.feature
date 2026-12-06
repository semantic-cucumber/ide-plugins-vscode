Feature: Migrating a plain step

  A plain step is migrated from "Migrate this step…", through the questions that create a
  definition. When its plain definition reads it alone, the semantic one replaces it.

  Scenario: A migrated step gets its semantic definition
    When an author migrates "the shop is open" of "test/integration/features/ordering/opening-hours.feature" on a copy "migrate-written" of the project, answering:
      | answer                |
      | Set up another system |
      | catalog               |
      | That's all            |
      | ordering.steps.ts     |
    Then the steps file "ordering.steps.ts" defines "the shop is open", applied in "catalog"

  Scenario: A plain definition no other step reads gives way to the semantic one
    When an author migrates "the shop is open" of "test/integration/features/ordering/opening-hours.feature" on a copy "migrate-removed" of the project, then looks at "opening-hours.steps.ts", answering:
      | answer                |
      | Set up another system |
      | catalog               |
      | That's all            |
      | ordering.steps.ts     |
    Then the editor shows "opening-hours.steps.ts", which no longer defines "the shop is open"


  Scenario: A plain step another scenario still plays keeps its plain body for it
    When an author migrates "the shop is open" of "test/integration/features/ordering/opening-hours.feature" on a copy "migrate-shared" of the project, then looks at "opening-hours.steps.ts", answering:
      | answer                |
      | Set up another system |
      | catalog               |
      | That's all            |
    Then the editor shows "opening-hours.steps.ts", which defines "the shop is open" with its plain body kept for the scenarios still legacy

  Scenario: A regular expression quoted before a plain step stays whole once the step is migrated beside it
    When an author migrates "the shop is open" of "test/integration/features/ordering/opening-hours.feature" on a copy "migrate-regex" of the project, then looks at "opening-hours.steps.ts", answering:
      | answer                 |
      | Set up another system  |
      | catalog                |
      | That's all             |
      | opening-hours.steps.ts |
    Then the editor shows "opening-hours.steps.ts", its plain definition of "the shop is open" replaced, and still with 'Given(/^the shop opens at "([^"]*)"$/, function (hour: string) {'

  Scenario: A plain step whose semantic phrase reads the other steps keeps its plain body for them
    When an author migrates 'the till is "ready"' of "test/integration/features/ordering/till.feature" on a copy "migrate-shared-phrase" of the project, then looks at "till.steps.ts", answering:
      | answer                |
      | Set up another system |
      | catalog               |
      | That's all            |
    Then the editor shows "till.steps.ts", which defines "the till is {value:string}" with its plain body kept for the scenarios still legacy

  Scenario: A plain step whose semantic phrase cannot read the other steps is given a phrase of its own
    When an author migrates "the till is ready" of "test/integration/features/ordering/till.feature" into "ordering.steps.ts" on a copy "migrate-own-phrase" of the project, then looks at the feature, answering:
      | field  | answer                           |
      |        | Set up another system            |
      |        | catalog                          |
      |        | That's all                       |
      | Phrase | the till is ready to take orders |
    Then the editor shows "till.feature" with "the till is ready to take orders"
    And the editor shows "till.feature" with "the till is counted"
