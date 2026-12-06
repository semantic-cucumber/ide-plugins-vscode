Feature: Run from the IDE

  Every scenario runs from ▶ in the gutter. The extension calls the project's semantic-cucumber
  run on the requested lines and writes to reports/ide, so the model of the full run is kept. The
  badges and the Box read the newest model that played each scenario. A run keeps the project's
  environment up for the next one, until "Semantic Cucumber: Stop the kept environment" stops it.

  The project opened is a copy whose run writes the model of a real run of orders, without the
  Docker stack of demo-shop: orders answers 201 to an order placed. Its environment is pretended.

  Scenario: A scenario run from the gutter says how it went
    When an author runs the scenario "An order placed is answered 202" of "test/integration/features/ordering/run-findings.feature" from the gutter, on a copy "ide-run-gutter" of the project
    Then the gutter marks the scenario "An order placed is answered 202" as failed

  Scenario: The badge of a scenario reads the run from the IDE
    When an author runs the scenario "An order placed is answered 202" of "test/integration/features/ordering/run-findings.feature" from the gutter, on a copy "ide-run-badge" of the project
    Then the line of the scenario "An order placed is answered 202" ends with a badge saying it failed, without a tick

  Scenario: A run from the IDE keeps the model of the full run
    When an author runs the scenario "An order placed is answered 202" of "test/integration/features/ordering/run-findings.feature" from the gutter, then opens the Box of the first scenario of "test/integration/features/ordering/place-order.feature", on a copy "ide-run-full-model" of the project
    Then the Box shows:
      | part     | name           |
      | status   | 201            |
      | use case | Place an order |

  Scenario: The environment a run kept stops on demand
    When an author runs the scenario "An order placed is answered 202" of "test/integration/features/ordering/run-findings.feature" from the gutter, then stops the environment it kept, on a copy "ide-run-stop" of the project
    Then the status bar no longer shows a kept environment
