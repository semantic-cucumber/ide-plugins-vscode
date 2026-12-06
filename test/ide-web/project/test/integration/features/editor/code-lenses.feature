Feature: Lenses in the code

  Above a step definition, a use case or an actor class, a lens counts where the scenarios use it
  and opens them in a peek view. Above a use case, the case checklist says which expected cases the
  scenarios cover and which they miss, and names apart a case it does not count. An actor's lens opens the actor view: its kind, the use cases
  it plays and the scenarios that play them.

  Scenario: Above a step definition, a lens counts the steps that use it and their scenarios
    When an author opens the file "test/integration/steps/ordering.steps.ts"
    Then the lens above "Given.Fact('inventory can reserve the stock')" reads "5 steps · 5 scenarios"

  Scenario: Above a use case, a lens counts the scenarios that play it
    When an author goes to the declaration "hideOrder" of "test/integration/semantics/domains/ordering/use-cases.ts"
    Then the lens above "export const hideOrder" reads "played in 3 scenarios"

  Scenario: The scenarios that play a use case open in a peek view
    When an author follows the lens "played in 3 scenarios" above the declaration "hideOrder" of "test/integration/semantics/domains/ordering/use-cases.ts"
    Then a peek view lists:
      | entry                                                 |
      | The customer hides their order                        |
      | Hiding the order of another customer changes nothing  |
      | A visitor cannot hide an order                        |

  Scenario: The case checklist of a use case says which expected case no scenario covers
    When an author goes to the declaration "hideOrder" of "test/integration/semantics/domains/ordering/use-cases.ts"
    Then the lens above "export const hideOrder" reads "✗ resource not found"

  Scenario: A case the checklist does not count is named apart, with what the run saw of it
    When an author goes to the declaration "refundOrder" of "test/integration/semantics/domains/ordering/use-cases.ts"
    Then the lens above "export const refundOrder" reads "(conflict observed)"
    And no lens above "export const refundOrder" reads "✓ conflict"

  Scenario: A covered case opens the scenarios that cover it
    When an author picks the case "nominal" from the lens "cases 3/4" above the declaration "hideOrder" of "test/integration/semantics/domains/ordering/use-cases.ts"
    Then a peek view lists only the scenario "The customer hides their order"

  Scenario: The steps that touch the same part of the same system open from a definition
    When an author follows the lens "2 definitions on the same part" of "test/integration/steps/ordering.steps.ts"
    Then a peek view lists:
      | entry                                 |
      | the catalog no longer sells           |

  Scenario: The actor view presents an actor and the use cases it plays
    When an author follows the lens "Actor view" of "test/integration/semantics/actors/customer.actor.ts"
    Then the actor view presents "Customer", of the kind "human", playing:
      | use case                       |
      | Place an order                 |
      | List my orders                 |
      | Cancel an order                |
      | Hide an order from the history |
      | Refund an order                |

  Scenario: The actor view of every actor opens from the actors of initSemantics
    When an author follows the lens "Actor view — all actors" of "test/integration/semantics/init.ts"
    Then the actor view lists the actors:
      | actor         |
      | Customer      |
      | Support agent |
      | Visitor       |

  Scenario: Above a step definition no step uses, a lens says it is unused
    When an author opens the file "test/integration/steps/warehouse.steps.ts" on a copy "usage-lenses" of the project
    Then the lens above "Given.State('the warehouse is closed')" reads "⚠ unused"

  Scenario: Above a use case no scenario plays, a lens says it was never played
    When an author goes to the declaration "archiveOrder" of "test/integration/semantics/domains/ordering/archiving.ts", on a copy "usage-lenses" of the project
    Then the lens above "export const archiveOrder" reads "⚠ never played"

  Scenario: Above a system no semantic step uses, a lens says so
    When an author goes to the declaration "loyalty" of "test/integration/semantics/systems/loyalty.ts", on a copy "usage-lenses" of the project
    Then the lens above "export const loyalty" reads "⚠ no semantic step uses it"

  Scenario: Above a system, a lens counts the scenarios that set it up and those that check it
    When an author goes to the declaration "payments" of "test/integration/semantics/systems/payments.ts"
    Then the lens above "export const payments" reads "set up in 3 scenarios"
    And the lens above "export const payments" reads "checked in 2 scenarios"

  Scenario: Above an actor class, a lens counts the scenarios it appears in
    When an author goes to the declaration "Customer" of "test/integration/semantics/actors/customer.actor.ts"
    Then the lens above "export class Customer" reads "appears in 38 scenarios"

  Scenario: The references of a step definition are the steps its lens counts
    When an author looks for the references of the definition "inventory can reserve the stock" of "test/integration/steps/ordering.steps.ts"
    Then a peek view lists:
      | entry                 |
      | place-order.feature   |
      | run-findings.feature  |
      | opening-hours.feature |

  Scenario: A screen reader hears the actor view by the name of its actor
    When an author follows the lens "Actor view" of "test/integration/semantics/actors/customer.actor.ts"
    Then a screen reader hears the actor view titled "Customer" alone
