Feature: Searching the scenarios of a project

  The search panel finds scenarios by words of their names or steps, ranks them in ready-made
  views, filters them, says why each ranks where it does, and opens one at its line.

  Scenario: Words of a step find the scenario that plays it
    When an author searches the scenarios for "is asked to schedule the delivery"
    Then the search lists only "The shipping service schedules the delivery of an order placed"

  Scenario: The Failed view lists the scenario that failed in the last run
    When an author looks at the scenarios of the view "Failed"
    Then the search lists only "An order placed is answered 202"

  Scenario: The Most defects view ranks first the scenario with the most defects, and says why
    When an author looks at the scenarios of the view "Most defects"
    Then the search lists "The payment provider is mocked for an order that never pays" first, because of "3 effects that no effect phrase checks"

  Scenario: Each result of the Most defects view lists its defects, counted, under their total
    When an author looks at the scenarios of the view "Most defects"
    Then the search shows 3 defects for "The payment provider is mocked for an order that never pays", listed as:
      | defect                                 | tone    |
      | 3 effects that no effect phrase checks | warning |

  Scenario: A failure is listed among the defects in the tone of an error
    When an author looks at the scenarios of the view "Most defects"
    Then the search lists "1 failure" among the defects of "An order placed is answered 202", in the tone of an error

  Scenario: A scenario that failed counts among the defects
    When an author looks at the scenarios of the view "Most defects"
    Then the search ranks "An order placed is answered 202" for a reason that says it failed

  Scenario: A filter keeps its scenarios, and the other filters count what it leaves
    When an author filters the scenarios on the "Use case" "Refund an order"
    Then the search lists 6 scenarios, and its filter "Last run" counts "passed" for 6 of them

  Scenario: A scenario found opens at its line, the search still in view
    When an author opens "An order placed is answered 202" from the view "Failed"
    Then the editor shows "run-findings.feature" at line 6, the search still in view

  Scenario: The Not migrated view lists a scenario that still plays a plain step
    When an author looks at the scenarios of the view "Not migrated"
    Then the search panel lists the scenario "A customer orders while the shop is open"

  Scenario: The Slowest view ranks first the scenario the last runs took longest to play
    When an author looks at the scenarios of the view "Slowest"
    Then the search lists "The payment provider is mocked for an order that never pays" first

  Scenario: The filter of the last run keeps the scenarios no run played
    When an author filters the scenarios on the "Last run" "never played"
    Then the search lists exactly:
      | scenario                                                        |
      | Inventory cannot reserve the stock, the order stays placed      |
      | A customer orders while the shop is open                        |
      | The shipping service schedules the delivery of an order placed  |
      | A customer reads no order placed by someone else                |

  # The Given posing the order and the Then reading its new status are the two steps whose definitions use ordersDb.
  Scenario: A scenario found on a system opens with the steps that touch it highlighted, its background's among them
    When an author opens "The customer cancels their order, its stock goes back to inventory" found on the "System" "ordersDb"
    Then the editor highlights the steps:
      | step                                         |
      | Alice has an order "o-1" that is "CONFIRMED" |
      | the order "o-1" is now "CANCELLED"           |
    And the editor dims the other steps of the scenario:
      | step                                                          |
      | Alice is a customer                                           |
      | inventory can release the stock                               |
      | Alice cancels the order "o-1"                                 |
      | Alice receives 200                                            |
      | inventory is asked to release 1 "mug-blue" of the order "o-1" |
      | the audit trail records the order as "CANCELLED"              |
      | orders announces that the order "o-1" is cancelled            |

  # The When wrote in the orders and audit tables, the two Thens on them check it; the Given posing the order is a state.
  Scenario: A scenario found on an effect of the When opens with that When highlighted, and the Thens that check it
    When an author opens "The customer cancels their order, its stock goes back to inventory" found on the effect "Writes in a database"
    Then the editor highlights the steps:
      | step                                             |
      | Alice cancels the order "o-1"                    |
      | the order "o-1" is now "CANCELLED"               |
      | the audit trail records the order as "CANCELLED" |

  # The copy keeps two runs: the older wrote in the orders or audit tables in ten scenarios, the newer in three, two of
  # which are one scenario played by its two routes, a single result.
  Scenario: An effect of the When, picked beside the search box, keeps the scenarios whose When had it
    When an author picks the effect "Writes in a database" beside the search box
    Then the search lists exactly:
      | scenario                                                           |
      | A gift wrapped order is recorded as such                           |
      | An order awaiting stock is cancelled without asking inventory      |
      | An order placed is answered 202                                    |
      | Inventory is unavailable, the order stays placed                   |
      | Support cancels the order of a customer                            |
      | Support refunds a cancelled order                                  |
      | The customer cancels their order, its stock goes back to inventory |
      | The customer hides their order                                     |
      | The payment provider is mocked for an order that never pays        |
      | The stock is reserved, the order is confirmed                      |
      | The stock is short, the order awaits it                            |
    And a screen reader hears the effect "Writes in a database" as pressed, with its 11 scenarios
