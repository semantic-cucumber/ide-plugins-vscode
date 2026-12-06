Feature: A front in the editor

  A front is read in the editor as a back is: each step says in its hover what it does and the
  system it touches, a lens names the use case of each scenario, the definitions and use cases
  count where they are used, the Box unfolds a scenario's steps, and the search finds them.

  Scenario: Hovering a state of a front names the browser storage it sets up and its key
    When an author hovers the step 'the customer has previously put 2 "Desk lamp" at "24.00" in their cart' of "test/integration/features/cart/empty-cart.feature" in "storefront"
    Then the hover reads:
      | text         |
      | State set up |
      | storage:shop |
      | cart         |

  Scenario: Hovering a check of a front names what it reads on the page
    When an author hovers the step 'the cart totals "€48.00"' of "test/integration/features/cart/cart.feature" in "storefront"
    Then the hover reads:
      | text       |
      | Fact check |
      | total      |

  Scenario: Hovering an act of a front names the use case it plays
    When an author hovers the step 'the customer increases the quantity of "Desk lamp"' of "test/integration/features/cart/cart.feature" in "storefront"
    Then the hover reads:
      | text                            |
      | Use case                        |
      | Increase the quantity of a line |

  Scenario: Above a scenario of a front, a lens names the use case it plays
    When an author opens the feature "test/integration/features/cart/cart.feature" in "storefront"
    Then the lens above "Scenario: Increasing a quantity updates the totals" reads "▶ Increase the quantity of a line"

  Scenario: Above a use case of a front, a lens counts the scenarios that play it
    When an author goes to the declaration "increaseQuantity" of "test/integration/semantics/domains/cart/use-cases.ts" in "storefront"
    Then the lens above "export const increaseQuantity" reads "played in 1 scenario"

  Scenario: A step of a front leads to its definition
    When an author goes to the definition of the step 'the cart totals "€48.00"' of "test/integration/features/cart/cart.feature" in "storefront"
    Then the editor shows "cart.steps.ts" at "Then.Fact('the cart totals {amount:string}')"

  Scenario: The Box of a scenario of a front unfolds its steps
    When an author unfolds the steps of the Box of the first scenario of "test/integration/features/cart/cart.feature" in "storefront"
    Then the Box lists the 5 steps of its scenario, from "the customer is signed in" to 'a success toast reads "Added to your cart"'

  Scenario: A step of a front no definition reads is listed in the Problems panel
    When an author looks at the problems of "test/integration/features/cart/empty-cart.feature" in "storefront"
    Then the Problems panel lists "No step definition matches this step" at line 7 of "empty-cart.feature"

  Scenario: Words of a step of a front find the scenario that plays it
    When an author searches the scenarios of "storefront" for "increases the quantity"
    Then the search lists only "Increasing a quantity updates the totals"

  Scenario: The badge of a scenario of a front the screen refuses says the case is forbidden
    When an author opens the feature "test/integration/features/access/access-control.feature" in "storefront"
    Then the badge of the scenario "A customer may not take a product off sale" says "⊘ forbidden"

  Scenario: The badge of a scenario of a front that plays its use case says the case is nominal
    When an author opens the feature "test/integration/features/cart/cart.feature" in "storefront"
    Then the badge of the scenario "A product added from the catalog is kept in the browser" says "nominal"
