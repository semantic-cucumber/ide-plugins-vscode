Feature: The settings of the extension

  Each feature the extension draws has its own switch, on by default and applied without
  reloading. The settings present three densities, Minimal, Standard and Everything, and a switch
  per feature, and are written to the workspace's .vscode/settings.json.

  Scenario: The settings open from the gear of the search panel
    When an author opens the settings from the gear of the search panel
    Then the settings offer:
      | choice     |
      | Minimal    |
      | Standard   |
      | Everything |
      | Box lens   |
      | Case badge |

  Scenario: A feature turned off leaves the editor at once
    When an author turns off the "Box lens" in the settings over "test/integration/features/ordering/place-order.feature", on a copy "box-lens-off" of the project
    Then the scenarios of the feature have the lens "▶ Place an order", and no lens "Box"

  Scenario: A feature turned off is written to the settings of the workspace
    When an author turns off the "Box lens" in the settings over "test/integration/features/ordering/place-order.feature", then opens the settings of the workspace, on a copy "settings-file" of the project
    Then the settings of the workspace turn a feature of the extension off

  Scenario: The Minimal density keeps the problems and draws nothing over the text
    When an author chooses the density "Minimal" in the settings over "test/integration/features/ordering/reserve-stock.feature", on a copy "minimal" of the project
    Then the step "inventory cannot reserve the stock" is underlined as a problem
    And the feature shows no lens

  Scenario: A screen reader hears which density of the settings is chosen
    When an author opens the settings from the gear of the search panel
    Then a screen reader hears the density "Everything" as the one chosen

  Scenario: A screen reader hears a switch of the settings by its label
    When an author opens the settings from the gear of the search panel
    Then a screen reader hears the switch "Box lens" by that name alone
