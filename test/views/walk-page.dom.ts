import { WALK_SCRIPT } from '../../src/views/walk-view';

export interface Walk {
  show(state: unknown): void;
  cancel(): void;
  checked(message: { step: string; ok: boolean; message?: string }): void;
}

const createWalk = new Function(`${WALK_SCRIPT}\nreturn createWalk;`)() as (elements: Record<string, HTMLElement>, post: (message: unknown) => void) => Walk;

export const LABELS = { back: 'Back', cancel: 'Cancel', next: 'Continue', filter: 'Type to filter', nothingMatches: 'Nothing matches', nothingDeclared: 'Nothing declared yet', suggested: 'suggested by the step' };

/** The page of an assistant on one step, what it sends to the extension kept in `posted`. */
export function walkPage(step: object, answered = 0): { walk: Walk; posted: unknown[] } {
  const named = (tag: string, id: string) => {
    const node = document.createElement(tag);
    node.id = id;
    document.body.append(node);
    return node;
  };
  const elements = Object.fromEntries(
    [['div', 'trail'], ['div', 'card'], ['div', 'preview'], ['p', 'file'], ['pre', 'code'], ['h3', 'previewTitle'], ['button', 'back'], ['button', 'next'], ['button', 'cancel']].map(([tag, id]) => [id, named(tag!, id!)]),
  );
  const posted: unknown[] = [];
  const walk = createWalk(elements, (message) => posted.push(message));
  walk.show({ recap: { lines: [] }, answered, step, labels: LABELS, finished: false });
  return { walk, posted };
}

export const press = (focused: Element, key: string) => focused.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

export const type = (field: Element, text: string) => {
  if (!(field instanceof HTMLInputElement)) throw new Error('no field to type in');
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};
