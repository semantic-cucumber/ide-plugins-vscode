import type { ComposedScenario, ObservedAssignment } from '@semantic-cucumber/cucumber/lsp-protocol';
import type { StepAdded } from '../views/step-draft';

/** Where the author put the items an observed run gave: dropped on a box, or detached from the box a Given gave it. */
export class ItemPlacements {
  private assignments: ObservedAssignment[] = [];
  private detached: string[] = [];
  private added = new Map<string, StepAdded>();

  assign(item: string, line: number): void {
    this.assignments = [...this.assignments.filter((assignment) => assignment.item !== item), { item, line }];
    this.detached = this.detached.filter((id) => id !== item);
    this.added.delete(item);
  }

  /** An item dropped on a column: the step added for it pushes down the boxes below. */
  assignToAddedStep(item: string, line: number, phrase: string): void {
    this.shiftFrom(line, 1);
    this.assign(item, line);
    this.added.set(item, { line, phrase });
  }

  /** An item dropped by the author leaves its box, giving back the step added for it when no other item holds it; one a Given touched is detached from it. */
  detach(item: string): StepAdded | undefined {
    const added = this.added.get(item);
    this.added.delete(item);
    if (this.assignments.some((assignment) => assignment.item === item)) this.assignments = this.assignments.filter((assignment) => assignment.item !== item);
    else if (!this.detached.includes(item)) this.detached = [...this.detached, item];
    return added !== undefined && !this.assignments.some((assignment) => assignment.line === added.line) ? added : undefined;
  }

  /** The boxes below a step removed move back up. */
  stepRemoved(line: number): void {
    this.shiftFrom(line + 1, -1);
  }

  clear(): void {
    this.assignments = [];
    this.detached = [];
    this.added.clear();
  }

  asScenario(): Pick<ComposedScenario, 'assignments' | 'detached'> {
    return { ...(this.assignments.length === 0 ? {} : { assignments: this.assignments }), ...(this.detached.length === 0 ? {} : { detached: this.detached }) };
  }

  private shiftFrom(line: number, by: number): void {
    this.assignments = this.assignments.map((assignment) => (assignment.line >= line ? { ...assignment, line: assignment.line + by } : assignment));
    for (const [item, added] of this.added) if (added.line >= line) this.added.set(item, { ...added, line: added.line + by });
  }
}
