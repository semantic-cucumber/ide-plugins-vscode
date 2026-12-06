Feature: What the catalog offers

  Scenario Outline: A customer orders a product the catalog <offer>
    Given Alice is a customer
    And the catalog <offer> "<sku>" at 12.90
    And inventory can reserve the stock
    When Alice orders 2 units of "<sku>"
    Then Alice receives 201

    Examples:
      | offer            | sku      |
      | sells            | mug-blue |
      | no longer offers | mug-red  |

  Scenario Outline: A customer orders while inventory <refusal>
    Given Alice is a customer
    And the catalog sells "mug-blue" at 12.90
    And inventory <refusal>
    When Alice orders 2 units of "mug-blue"
    Then Alice receives 503

    Examples:
      | refusal  |
      | is down  |
      | times out |
