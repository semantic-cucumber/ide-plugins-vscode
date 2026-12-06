import { describe, expect, it } from 'vitest';

import { newScenarioText, scenarioTextAt } from '../../src/client/composed-text';

const lines = `Feature: Orders

  Background:
    Given Alice is a customer

  Scenario: Alice cancels
    When Alice cancels the order "o-1"
    Then Alice receives 200

  @slow
  Scenario Outline: Alice orders <sku>
    When Alice orders 1 unit of <sku>

    Examples:
      | sku |
      | mug |

  Scenario: Last one
    Then Alice receives 401
`;

describe('the scenario the composer opens at a line', () => {
  it('runs from its heading to its last line, without the blank lines that follow', () => {
    expect(scenarioTextAt(lines, 6)).toEqual({ line: 5, text: '  Scenario: Alice cancels\n    When Alice cancels the order "o-1"\n    Then Alice receives 200' });
    expect(scenarioTextAt(lines, 5)?.line).toBe(5);
  });

  it("keeps an outline's examples, and leaves the tags above it to it", () => {
    expect(scenarioTextAt(lines, 7)?.text.endsWith('Then Alice receives 200')).toBe(true);
    expect(scenarioTextAt(lines, 11)?.text.split('\n')).toHaveLength(6);
  });

  it('ends with the file', () => {
    expect(scenarioTextAt(lines, 18)).toEqual({ line: 17, text: '  Scenario: Last one\n    Then Alice receives 401' });
  });

  it('is nothing outside a scenario: the feature line, the background', () => {
    expect(scenarioTextAt(lines, 0)).toBeUndefined();
    expect(scenarioTextAt(lines, 3)).toBeUndefined();
  });
});

describe('a new scenario', () => {
  it('starts indented as the scenarios of the feature', () => {
    expect(newScenarioText('Feature: f\n\n    Scenario: s\n      Given x\n')).toBe('    Scenario: ');
  });

  it('is indented by two spaces in a feature without a scenario', () => {
    expect(newScenarioText('Feature: f\n')).toBe('  Scenario: ');
  });
});
