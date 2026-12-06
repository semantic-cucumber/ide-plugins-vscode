import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const VIEWS = path.join(__dirname, '../../src/views');
// A script a view writes in a template literal is code: a backslash there is kept only doubled, and `\n` or `\b` turn
// into a line break or a backspace inside it. Only what the template itself needs escaped may follow one.
const KEPT_AFTER_A_BACKSLASH = /[\\`$\n\r]/;

/** Each backslash a view's script loses or turns into another character, in its templates and in the strings they hold. */
function droppedEscapes(file: string): string[] {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const dropped: string[] = [];
  const checked = (node: ts.Node, skip: number) => {
    const raw = node.getText(source);
    for (let index = skip; index < raw.length; index += 1) {
      if (raw[index] !== '\\') continue;
      const next = raw[index + 1] ?? '';
      if (!KEPT_AFTER_A_BACKSLASH.test(next)) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source) + index);
        dropped.push(`${path.basename(file)}:${line + 1} \\${next}`);
      }
      index += 1;
    }
  };
  const visit = (node: ts.Node, inTemplate: boolean): void => {
    const template = ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node);
    if (template) checked(node, 0);
    else if (inTemplate && ts.isStringLiteral(node)) checked(node, 0);
    ts.forEachChild(node, (child) => visit(child, inTemplate || ts.isTemplateExpression(node)));
  };
  visit(source, false);
  return dropped;
}

describe('the scripts of the views', () => {
  it('keep every backslash they are written with: a regular expression in a script writes it doubled', () => {
    const files = fs.readdirSync(VIEWS).filter((name) => name.endsWith('.ts')).map((name) => path.join(VIEWS, name));

    expect(files.flatMap(droppedEscapes)).toEqual([]);
  });

  it('tells a backslash a script loses or turns into another character from one it keeps', () => {
    const file = path.join(__dirname, 'escapes.fixture.ts');
    fs.writeFileSync(
      file,
      [
        'export const kept = `x.split(/\\\\s+/) \\` \\${y}`;',
        'export const dropped = `x.search(/\\S/)`;',
        'export const backspace = `x.split(/\\bword/)`;',
        'export const broken = `x.split(/\\n/)`;',
        "export const quoted = `${'x.split(/\\s+/)'}`;",
        '',
      ].join('\n'),
    );
    try {
      expect(droppedEscapes(file)).toEqual(['escapes.fixture.ts:2 \\S', 'escapes.fixture.ts:3 \\b', 'escapes.fixture.ts:4 \\n', 'escapes.fixture.ts:5 \\s']);
    } finally {
      fs.rmSync(file);
    }
  });
});
