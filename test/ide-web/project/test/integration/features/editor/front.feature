Feature: The assistant in a front

  In a front, the assistant asks a Then what the user notices after the use case, on the screen and
  outside it. A page or an element the project does not declare yet is declared on the way, and a
  use case of a front asks the page it opens first.

  Scenario: A Then of a front asks what the user notices after the use case
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer |
    Then the assistant asks "What does the user notice after the use case?"
    And the assistant offers:
      | answer                         |
      | Something appears              |
      | Something disappears           |
      | The page shows a value         |
      | The user is refused            |
      | The browser is on a page       |
      | A service is called            |
      | A message is sent              |
      | Data is in a state             |

  Scenario: A check on the screen asks its page among those the front declares
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                                  |
      | The page shows a value, a list, a state |
      | The page shows a value, a list, a state |
    Then the assistant offers:
      | answer    |
      | CartPage  |
      | HomePage  |
      | New page… |

  Scenario: A page the front does not declare yet is declared on the way
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                                  |
      | The page shows a value, a list, a state |
      | The page shows a value, a list, a state |
      | New page…                               |
    Then the assistant says "The new page's name"

  Scenario: An element the page does not declare yet is declared on the way
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                                  |
      | The page shows a value, a list, a state |
      | The page shows a value, a list, a state |
      | CartPage                                |
    Then the assistant offers:
      | answer       |
      | empty        |
      | total        |
      | New element… |

  Scenario: A use case of a front asks the page it opens first
    When an author creates the use case "addToWishlist" from its quick fix in "test/integration/steps/wishlist.steps.ts" of the front, answering:
      | answer |
      | cart   |
    Then the assistant says "opens first"
    And the assistant offers:
      | answer      |
      | CartPage    |
      | ProductPage |
      | New page…   |

  Scenario: A use case of a front names the type of no actor, any actor may try it
    When an author creates the use case "addToWishlist" from its quick fix in "test/integration/steps/wishlist.steps.ts" of the front, answering:
      | answer   |
      | cart     |
      | CartPage |
    Then the assistant shows the code being written, with "exec: async (actor) => {"

  Scenario: A When that plays a use case of a front is open to any actor
    When an author answers the assistant on 'the customer discards "Desk lamp" from their cart' of "test/integration/features/cart/discard-line.feature" in the front:
      | answer                  |
      | An actor does something |
      | removeFromCart          |
    Then the preview of the definition holds "the {actor} discards"

  Scenario: A check of what a page shows waits for the page to render it
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                                  |
      | The page shows a value, a list, a state |
      | The page shows a value, a list, a state |
      | CartPage                                |
      | empty                                   |
    Then the assistant shows the code being written, with "within('5s')"

  Scenario: The Box of a scenario of a front shows its actor, its use case and what it read
    When an author opens the Box of the first scenario of "test/integration/features/cart/cart.feature" in "storefront"
    Then the Box shows:
      | part     | name                      |
      | actor    | Customer                  |
      | use case | Add a product to the cart |
      | input    | catalog                   |

  Scenario: A state checked by a Then of a front can be read in the storage the front declares
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                  |
      | I know the check I want |
      | Something is in a state |
      | It is there             |
    Then the assistant offers:
      | answer      |
      | shopStorage |

  Scenario: A state a Then of a front reads outside the screen is asked among what the browser keeps
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer             |
      | Data is in a state |
      | It is there        |
    Then the assistant offers:
      | answer       |
      | shopStorage  |
      | shopCookies  |
      | tabStorage   |
      | shopDatabase |
      | New system…  |
    And the assistant offers "shopStorage", and not "catalog"

  Scenario: A state of a front is read in the key of a storage, the time the page takes to write it
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer             |
      | Data is in a state |
      | It is there        |
      | shopStorage        |
      | keys.cart          |
      | It is there, whoever wrote it |
      | That's all         |
      | cart.steps.ts      |
    Then the preview of the definition writes ".holdsIn(shopStorage.keys.cart, within('5s'),"

  Scenario: A key the use case wrote is checked as a change, and the assistant asks which the step means
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer             |
      | Data is in a state |
      | It is there        |
      | shopStorage        |
      | keys.cart          |
    Then the assistant offers:
      | answer                        |
      | Yes, the use case wrote it      |
      | It is there, whoever wrote it |

  Scenario: A key the use case wrote is checked by .changedIn
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | answer                   |
      | Data is in a state       |
      | It is there              |
      | shopStorage              |
      | keys.cart                |
      | Yes, the use case wrote it |
      | That's all               |
      | cart.steps.ts            |
    Then the preview of the definition writes ".changedIn(shopStorage.keys.cart, within('5s'),"

  Scenario: A storage the front does not declare yet is declared on the way, and its key read
    When an author answers the assistant on "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in the front:
      | field | answer             |
      |       | Data is in a state |
      |       | It is there        |
      |       | New system…        |
      | Name  | wishlistStorage    |
      |       | localStorage       |
      | Key   | wishlist           |
      |       | It is there, whoever wrote it |
      |       | That's all         |
      |       | cart.steps.ts      |
    Then the preview of the definition writes ".holdsIn(wishlistStorage.keys.wishlist, within('5s'),"
    And the assistant says "wishlistStorage"

  Scenario: The definition of a state of a front is written in the steps file chosen
    When an author creates the definition of "the cart says it is empty" of "test/integration/features/cart/empty-cart.feature" in "storefront-definition-written", answering:
      | answer             |
      | Data is in a state |
      | It is there        |
      | shopStorage        |
      | keys.cart          |
      | It is there, whoever wrote it |
      | That's all         |
      | cart.steps.ts      |
    Then the editor shows "cart.steps.ts", whose code holds "Then.Fact('the cart says it is empty'"
    And the editor shows "cart.steps.ts", whose code holds ".holdsIn(shopStorage.keys.cart, within('5s'),"

