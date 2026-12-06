/** One target per feature, as `run` reads it: the file alone when it is played whole, else `file:3:12`. */
export function runTargets(targets: readonly string[]): string[] {
  const byFile = new Map<string, Set<number> | 'whole'>();
  for (const target of targets) {
    const [, file = target, line] = /^(.*?)(?::(\d+))?$/.exec(target) ?? [];
    const known = byFile.get(file);
    if (line === undefined || known === 'whole') {
      byFile.set(file, 'whole');
      continue;
    }
    byFile.set(file, new Set([...(known ?? []), Number(line)]));
  }
  return [...byFile].map(([file, lines]) => (lines === 'whole' ? file : `${file}${[...lines].sort((left, right) => left - right).map((line) => `:${line}`).join('')}`));
}

/**
 * `semantic-cucumber run`'s arguments: written, never served, into its own reports so the full run's model stays; the
 * environment kept for the next runs, so that a scenario run again does not wait for its containers (lib 074);
 * observed step by step when the composer migrates the scenario from what it touched (lib 126).
 */
export function runArguments(targets: readonly string[], reports: string, options: { readonly observe?: boolean } = {}): string[] {
  return ['run', '--no-serve', '--reuse-env', ...(options.observe === true ? ['--observe'] : []), '--reports', reports, ...targets];
}

/** The newest model written since the run started: an older one tells how another run went. */
export function modelWrittenBy(models: readonly { readonly path: string; readonly modified: number }[], started: number): string | undefined {
  return models.filter((model) => model.modified >= started).sort((left, right) => right.modified - left.modified)[0]?.path;
}
