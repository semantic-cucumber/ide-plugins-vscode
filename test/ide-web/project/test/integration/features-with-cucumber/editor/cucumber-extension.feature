Feature: Beside the Cucumber extension

  The official Cucumber extension does not know semantic operations, so it reports every semantic
  step as undefined. This extension reports the steps that really are.

  It plays in a run of its own, npm run ti:with-cucumber: installed, the Cucumber extension
  underlines every step of every feature, which the other scenarios would read as their own.

  Scenario: Beside the Cucumber extension, only the step no definition reads is a problem of semantic-cucumber
    When an author looks at the problems of "test/integration/features/ordering/reserve-stock.feature", on a copy "with-cucumber" of the project that the Cucumber extension reads too
    Then semantic-cucumber lists only line 6 as a problem, where the Cucumber extension lists line 5 too
