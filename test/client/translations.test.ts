import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const json = (path: string) => JSON.parse(read(path)) as Record<string, string>;

describe('the words of the extension itself', () => {
  it('declare every text of the manifest in English and in French', () => {
    const keys = [...read('package.json').matchAll(/"%([^%"]+)%"/g)].map((match) => match[1]!);
    expect(Object.keys(json('package.nls.json')).sort()).toEqual([...new Set(keys)].sort());
    expect(Object.keys(json('package.nls.fr.json')).sort()).toEqual([...new Set(keys)].sort());
  });

  it('translate every text the client says, the views being the server’s', () => {
    const sources = (folder: string): string[] =>
      readdirSync(new URL(`../../${folder}`, import.meta.url), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? sources(join(folder, entry.name)) : [read(join(folder, entry.name))]));
    const said = sources('src').flatMap((source) => [...source.matchAll(/l10n\.t\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map((match) => match[2]!.replace(/\\(['"])/g, '$1')));
    expect(said.filter((text) => json('l10n/bundle.l10n.fr.json')[text] === undefined)).toEqual([]);
  });
});
