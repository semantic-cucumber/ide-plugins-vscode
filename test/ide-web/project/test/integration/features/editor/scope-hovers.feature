Feature: Hovering a scope step

  The rights of a scenario rest on its scopes: a resource placed in one, an actor given access to
  another. Hovering a ResourceInScope step lists the scenario's scopes and their resources; hovering
  an ActorHasAccessToScope step says whether the step puts the actor in or out of the scope of the
  act.

  Scenario: Hovering a resource placed in a scope lists the scopes of the scenario and their resources
    When an author hovers the step 'an order "o-2" placed by "Bob"' of "test/integration/features/ordering/hide-order.feature"
    Then the hover reads:
      | text                     |
      | Scopes of this scenario  |
      | Bob                      |
      | o-2                      |

  Scenario: A grant on the scope of the resource the act targets puts the actor in it
    When an author hovers the step 'Alice may manage the orders of "Bob"' of "test/integration/features/ordering/managed-orders.feature", on a copy "scope-access" of the project
    Then the hover reads:
      | text                         |
      | reaches the When's resource  |
      | Bob                          |

  Scenario: A grant on another scope than the resource's leaves the actor out of it
    When an author hovers the step 'Alice may manage the orders of "Carol"' of "test/integration/features/ordering/managed-orders.feature", on a copy "scope-access" of the project
    Then the hover reads:
      | text                                |
      | does not reach the When's resource  |
      | Carol                               |
