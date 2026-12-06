Feature: A project the editor cannot serve

  When the editor cannot serve a project, the search panel says why and what to do, and its
  "Restart the project's server" button starts the server again once that is done.

  Scenario Outline: The search panel says why a project is not served, and what to do
    When an author opens the scenario search in the project "<project>"
    Then the search panel says "<cause>", and points to "<remedy>"

    Examples:
      | project         | cause                                        | remedy                   |
      | no-project-file | No semantic-cucumber.json                    | semantic-cucumber init   |
      | no-library      | @semantic-cucumber/cucumber is not installed | npm install              |
      | node-not-found  | not found                                    | semanticCucumber.node    |
      | server-fails    | language server did not start                | Semantic Cucumber output |

  Scenario: Once the library is installed, restarting the server serves the project
    When an author installs the library in the project "no-library", then restarts its server from the search panel
    Then the search panel lists the scenario "A customer places an order"
    And the search panel no longer says "is not installed"

  Scenario: A library too old for the extension is named, with the version it needs
    When an author opens the scenario search in the project "library-too-old"
    Then the search panel points to the version "0.1.0" the extension needs

  Scenario: A screen reader hears the restart button of the search panel by its label
    When an author opens the scenario search in the project "no-project-file"
    Then a screen reader hears the button "Restart the project's server" of the search panel by that name alone
