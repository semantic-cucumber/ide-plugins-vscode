Feature: The assistant on a suite init has just set up

  The tutorial "Migrate my first scenario", once init and migrate-expressions have run, declares no
  system and no type of actor. The assistant declares on the way what the step needs, and never
  leaves the author on a question nothing answers.

  Scenario: A state checked in a project without system offers to declare one on the way
    When an author answers the migration of 'the orders table contains 2 "mug-blue" with status "CONFIRMED"' of "test/integration/features/place-order.feature" in "tutorial":
      | answer                  |
      | Something is in a state |
      | It is there             |
    Then the assistant offers:
      | answer      |
      | New system… |

  Scenario: A step rewritten with a type of actor nobody declared leads to declaring it
    When an author answers the migration of 'I am signed in as "alice@shop.test"' of "test/integration/features/place-order.feature" in "tutorial":
      | field | answer                                          |
      |       | Say an actor is signed in                       |
      | Step  | the customer is signed in as "alice@shop.test"  |
      |       | customer                                        |
    Then the assistant asks "What is a customer?"

  Scenario: A step that names no actor is rewritten whole, and keeps what it says
    When an author answers the migration of 'I am signed in as "alice@shop.test"' of "test/integration/features/place-order.feature" in "tutorial":
      | field | answer                                         |
      |       | Say an actor is signed in                      |
      | Step  | the customer is signed in as "alice@shop.test" |
      |       | customer                                       |
      |       | Human                                          |
    Then the preview of the definition holds "the {customer} is signed in as {"

  Scenario: A step that says an actor is signed in suggests signing the actor in
    When an author answers the migration of 'I am signed in as "alice@shop.test"' of "test/integration/features/place-order.feature" in "tutorial":
      | answer |
    Then the assistant suggests "Say an actor is signed in"
