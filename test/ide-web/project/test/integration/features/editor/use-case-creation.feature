Feature: Creating a use case

  Use cases are created from actor.performs(: "New use case…" leads its completion, and "Create the
  use case …" is a quick fix on an unknown name. From the completion, the panel asks what the use
  case does and names its constant after it, then its domain file, its route and who may call it.
  From the quick fix, the constant keeps the name written. Either way the use case is declared and
  put in actor.performs(…), imported.

  Scenario: A use case created from its quick fix is declared in its domain
    When an author creates the use case "bookADeliverySlot" from its quick fix, on a copy "new-use-case" of the project, then goes to its declaration in "test/integration/semantics/domains/ordering/use-cases.ts", answering:
      | field       | answer                            |
      |             | ordering                          |
      | Route       | POST /orders/:id/delivery-slot    |
      |             | Authenticated                     |
      | Description | Book a delivery slot for an order |
    Then the editor shows "use-cases.ts" at "export const bookADeliverySlot"
    And the editor shows "use-cases.ts" with "description: 'Book a delivery slot for an order'"

  Scenario: Creating a use case keeps the arguments the step already passes it
    When an author creates the use case "bookADeliverySlot" from its quick fix, on a copy "new-use-case-call" of the project, then opens the steps file that performs it, answering:
      | field       | answer                            |
      |             | ordering                          |
      | Route       | POST /orders/:id/delivery-slot    |
      |             | Authenticated                     |
      | Description | Book a delivery slot for an order |
    Then the steps file "delivery-slot.steps.ts" imports "bookADeliverySlot" and still calls it with "{ orderId }" alone

  Scenario: A use case created from the completion is named after what it does
    When an author creates a use case from the completion of actor.performs, on a copy "new-use-case-completion" of the project, then goes to the declaration of "bookDeliverySlots" in "test/integration/semantics/domains/ordering/use-cases.ts", answering:
      | field       | answer                         |
      | Description | Book delivery slots            |
      |             | ordering                       |
      | Route       | POST /orders/:id/delivery-slot |
      |             | Authenticated                  |
    Then the editor shows "use-cases.ts" at "export const bookDeliverySlots"
    And the editor shows "use-cases.ts" with "description: 'Book delivery slots'"

  Scenario: A use case created from the completion is performed where the completion was asked
    When an author creates a use case from the completion of actor.performs, on a copy "new-use-case-completion-call" of the project, then opens the steps file that performs it, answering:
      | field       | answer                         |
      | Description | Book delivery slots            |
      |             | ordering                       |
      | Route       | POST /orders/:id/delivery-slot |
      |             | Authenticated                  |
    Then the steps file "delivery-slot.steps.ts" imports "bookDeliverySlots" and performs it
