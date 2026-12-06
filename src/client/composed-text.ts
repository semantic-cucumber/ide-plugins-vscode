const SCENARIO_HEADING = /^(\s*)(Scenario|Scenario Outline|Scenario Template|Example):/;
const NEXT_BLOCK = /^\s*(Feature|Rule|Background|Scenario|Scenario Outline|Scenario Template|Example):/;
const BELONGS_TO_NEXT = /^\s*(@|#|$)/;

/** The scenario holding a line of a feature, from its heading: the text the composer opens with. */
export function scenarioTextAt(feature: string, line: number): { readonly line: number; readonly text: string } | undefined {
  const lines = feature.split('\n');
  let start = line;
  while (start >= 0 && !NEXT_BLOCK.test(lines[start] ?? '')) start -= 1;
  if (start < 0 || !SCENARIO_HEADING.test(lines[start] ?? '')) return undefined;
  let next = start + 1;
  while (next < lines.length && !NEXT_BLOCK.test(lines[next] ?? '')) next += 1;
  // The tags, comments and blank lines just above the next heading open it.
  let end = next - 1;
  while (end > start && BELONGS_TO_NEXT.test(lines[end] ?? '')) end -= 1;
  return line > end ? undefined : { line: start, text: lines.slice(start, end + 1).join('\n') };
}

/** The heading a new scenario starts from, indented as the scenarios of its feature. */
export function newScenarioText(feature: string): string {
  const indent = feature.split('\n').map((content) => SCENARIO_HEADING.exec(content)?.[1]).find((found) => found !== undefined) ?? '  ';
  return `${indent}Scenario: `;
}
