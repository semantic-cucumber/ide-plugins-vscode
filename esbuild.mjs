import { cpSync, mkdirSync } from 'node:fs';
import { context } from 'esbuild';

// The Box panel uses VS Code's icons, which a webview does not load by itself.
mkdirSync('dist/codicons', { recursive: true });
for (const file of ['codicon.css', 'codicon.ttf']) cpSync(`node_modules/@vscode/codicons/dist/${file}`, `dist/codicons/${file}`);

const watch = process.argv.includes('--watch');
const build = await context({
  entryPoints: ['src/extension.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node20',
  outfile: 'dist/extension.js',
  external: ['vscode'],
  // The ESM build of the contract opens with the lib's `createRequire(import.meta.url)`, which a CommonJS bundle cannot run.
  alias: { '@semantic-cucumber/cucumber/lsp-protocol': './node_modules/@semantic-cucumber/cucumber/dist/lsp/protocol.cjs' },
  sourcemap: watch,
  minify: !watch,
  logLevel: 'info',
});

if (watch) await build.watch();
else {
  await build.rebuild();
  await build.dispose();
}
