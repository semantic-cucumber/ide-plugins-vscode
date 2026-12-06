Feature: Creating a step definition with the assistant

  A step no definition reads offers to create its definition, in its hover and as a quick fix. The
  assistant, a panel beside the editor, asks one question at a time, shows the code as the author
  answers, and lists the files it will write before writing them.

  Scenario: The quick fix of a step no definition reads opens the assistant
    When an author starts creating the definition of "inventory cannot reserve the stock" in "test/integration/features/ordering/reserve-stock.feature" from its quick fix
    Then the assistant asks "What do you want to do?"

  Scenario: An answer picked in the list leads to the next question
    When an author answers the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature":
      | answer            |
      | An API was called |
    Then the assistant asks "Did it happen?"

  Scenario: A system the project does not declare yet is declared on the way
    When an author answers the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature":
      | answer            |
      | An API was called |
      | It happened       |
      | New system…       |
    Then the assistant asks "Its name?"

  Scenario: A text the assistant cannot use keeps the author on the question, and says why
    When an author types "deliveries" as the "Route" the assistant asks on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", after answering:
      | field | answer            |
      |       | An API was called |
      |       | It happened       |
      |       | New system…       |
      | Name  | shipping          |
      | Call  | scheduleDelivery  |
    Then the assistant says "A method, then the path", and does not let the author continue

  Scenario: A typed answer the assistant accepts shows in the code it will write
    When an author answers the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature":
      | field | answer              |
      |       | An API was called   |
      |       | It happened         |
      |       | New system…         |
      | Name  | shipping            |
      | Call  | scheduleDelivery    |
      | Route | PUT /deliveries/:id |
    Then the assistant shows the code being written, with "match: { method: 'PUT', path: '/deliveries/:id' }"

  Scenario: A step the assistant cannot write as it stands says what to change in it
    When an author answers the assistant on "an order placed by another customer" of "test/integration/features/ordering/delivery.feature":
      | answer                 |
      | Say whose a resource is |
      | ordersDb               |
    Then the assistant says "Quote the resource in the step", and offers no way forward but Back

  Scenario: Back asks the previous question again, the answers before it kept
    When an author goes back in the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", after answering:
      | answer            |
      | An API was called |
      | It happened       |
    Then the assistant asks "Did it happen?", its recap still holding "An API was called"

  Scenario: Escape asks before discarding the answers given
    When an author presses Escape in the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", after answering:
      | answer            |
      | An API was called |
    Then the assistant asks to confirm: "Discard the answers given?"

  Scenario: Keeping going after Escape keeps the answers given
    When an author presses Escape in the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", then keeps going, after answering:
      | answer            |
      | An API was called |
    Then the assistant asks "Did it happen?" again, with nothing left to confirm

  Scenario: An answer of the recap leads back to its question, the answers before it kept
    When an author changes the answer "It happened" from the recap of the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", after answering:
      | answer            |
      | An API was called |
      | It happened       |
      | New system…       |
    Then the assistant asks "Did it happen?", its recap still holding "An API was called"

  Scenario: The code being written follows the answers given
    When an author answers the assistant on "inventory cannot reserve the stock" of "test/integration/features/ordering/reserve-stock.feature":
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
    Then the assistant shows the code being written, with "reserveStock.unavailable()"

  Scenario: A file the assistant will write opens in a diff beside it
    When an author opens the file "ordering.steps.ts" the assistant will write for "inventory cannot reserve the stock" of "test/integration/features/ordering/reserve-stock.feature", after answering:
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | ordering.steps.ts        |
    Then a diff of "ordering.steps.ts" opens beside the assistant

  Scenario: The assistant writes the definition in the steps file chosen
    When an author creates the definition of "inventory cannot reserve the stock" in "test/integration/features/ordering/reserve-stock.feature", an API down on "inventory · reserveStock", in "ordering.steps.ts", on a copy "definition-written" of the project
    Then the steps file "ordering.steps.ts" defines "inventory cannot reserve the stock", applied in "inventory.reserveStock"

  Scenario: A change of row is checked only in a table whose rows have a key
    When an author answers the assistant on 'the order "o-1" is now archived' of "test/integration/features/ordering/order-archived-and-announced.feature", on a copy "definition-checks" of the project:
      | answer            |
      | A row was changed |
      | It happened       |
    Then the assistant offers "ordersDb", and not "orderAuditDb"

  Scenario: A message sent on a topic is awaited the time the bus takes to deliver it
    When an author answers the assistant on "orders announces that the order is placed" of "test/integration/features/ordering/order-archived-and-announced.feature", on a copy "definition-checks" of the project:
      | answer             |
      | A message was sent |
      | It happened        |
      | orderEvents        |
      | topics.orders      |
    Then the assistant shows the code being written, with "within('10s')"

  Scenario: A new API cannot take a route another API of the project answers
    When an author types "POST /refunds" as the "Route" the assistant asks on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature", after answering:
      | field | answer            |
      |       | An API was called |
      |       | It happened       |
      |       | New system…       |
      | Name  | shipping          |
      | Call  | scheduleDelivery  |
    Then the assistant says "refundPayment", and does not let the author continue

  Scenario: The assistant saves the steps file it writes
    When an author creates the definition of "inventory cannot reserve the stock" in "test/integration/features/ordering/reserve-stock.feature", an API down on "inventory · reserveStock", in "ordering.steps.ts", on a copy "definition-saved" of the project
    Then the file "ordering.steps.ts" is saved with the definition of "inventory cannot reserve the stock"

  Scenario: A Given asks what the author wants to do, among every setup the library knows
    When an author answers the assistant on 'the order "o-9" has no owner' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer |
    Then the assistant asks "What do you want to do?"
    And the assistant offers:
      | answer                              |
      | Describe a business entity          |
      | Stub an API                         |
      | Make an API answer an error         |
      | Make an API not know a resource     |
      | Declare an API down                 |
      | Add data to a database              |
      | Set up another system               |
      | Say whose a resource is             |
      | Present an actor                    |
      | Give an actor roles                 |
      | Give an actor access to a scope     |
      | Say a fact of an actor              |
      | Say an actor is signed in           |
      | Sign an actor out                   |
      | Make an actor's credentials invalid |

  Scenario: A Given that says a service is unavailable suggests declaring an API down
    When an author answers the assistant on "the shipping service is unavailable" of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer |
    Then the assistant suggests "Declare an API down" first

  Scenario: A Given that says a resource has no owner suggests describing an entity
    When an author answers the assistant on 'the order "o-9" has no owner' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer |
    Then the assistant suggests "Describe a business entity" first

  Scenario: The phrase of a definition reads a number and a quoted text of the step
    When an author answers the assistant on 'inventory cannot reserve 3 units of "mug-blue" for Alice this week' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | ordering.steps.ts        |
    Then the preview of the definition holds ":int} units of {"
    And the preview of the definition holds ":string} for "

  Scenario: A Then that says something never happened offers the absence first
    When an author answers the assistant on "inventory is never asked to reserve the stock" of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer            |
      | An API was called |
    Then the assistant asks "Did it happen?"
    And the assistant offers "It did not happen" first

  Scenario: A Then that says something happened offers its occurrence first
    When an author answers the assistant on 'the shipping service is asked to schedule the delivery of the order "A-1"' of "test/integration/features/ordering/delivery.feature":
      | answer            |
      | An API was called |
    Then the assistant offers "It happened" first

  Scenario: A Then of a back offers what the actor got, what happened or not, and what is true afterwards
    When an author answers the assistant on 'the order "o-9" is shipped' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer |
    Then the assistant offers:
      | answer                   |
      | A row was created        |
      | A row was changed        |
      | A row was removed        |
      | An API was called        |
      | A message was sent       |
      | Something is in a state  |

  Scenario: A When played by an actor asks the use case, then through which of its ways when several endpoints serve it
    When an author answers the assistant on 'Alice places an order of 3 "mug-green"' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer                 |
      | An actor does something |
      | placeOrder              |
    Then the assistant asks "Through which trigger?"
    And the assistant offers:
      | answer  |
      | current |
      | legacy  |

  Scenario: A When that names no known actor asks to rewrite the step
    When an author answers the assistant on 'a stranger places an order of 3 "mug-green"' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer                  |
      | An actor does something |
    Then the assistant offers:
      | answer             |
      | Rewrite the step… |

  Scenario: A project with no steps file yet gets its first one in steps/
    When an author answers the assistant on "inventory cannot reserve the stock" of "test/integration/features/ordering/reserve-stock.feature", on a copy "no-steps-file" of the project that has no steps file yet:
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | New file…                |
    Then the assistant says "In test/integration/steps"

  Scenario: A screen reader hears an answer of the assistant by its label
    When an author starts creating the definition of "inventory cannot reserve the stock" in "test/integration/features/ordering/reserve-stock.feature"
    Then a screen reader hears the answer "Declare an API down" by that name alone

  Scenario: The phrase of a definition reads the actor the step names
    When an author answers the assistant on 'inventory cannot reserve 3 units of "mug-blue" for Alice this week' of "test/integration/features/ordering/variants.feature", on a copy "assistant-variants" of the project:
      | answer                   |
      | Declare an API down      |
      | inventory · reserveStock |
      | That's all               |
      | ordering.steps.ts        |
    Then the preview of the definition holds "for {customer} this week"
