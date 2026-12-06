/** Which files an assistant wrote get saved: a run from a terminal or the CI reads the disk, not the editor's buffers. */
export interface Saving {
  readonly save: readonly string[];
  /** Files the author had changed and not saved before: saving them would write what they were still typing. */
  readonly leftUnsaved: readonly string[];
}

export function savingOf(written: readonly string[], unsavedBefore: ReadonlySet<string>): Saving {
  const files = [...new Set(written)];
  return { save: files.filter((file) => !unsavedBefore.has(file)), leftUnsaved: files.filter((file) => unsavedBefore.has(file)) };
}
