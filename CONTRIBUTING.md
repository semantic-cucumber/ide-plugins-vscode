# Contributing

```bash
npm install
npm test                  # Vitest: the drawing of the views and the client's logic
npm run typecheck
npm run test:integration  # runs VS Code on test/integration/workspace, with the library's real server
npm run preview-box -- <project> <feature:line> <out dir>  # a scenario's Box and sequence in a browser, from the project's server
npm run package           # builds semantic-cucumber-vscode-0.1.0.vsix
```

`test/ide-web` plays the extension as an author uses it, in VS Code served in a
browser and driven by semantic-cucumber: its README says how to run it.

The contract comes from `@semantic-cucumber/cucumber/lsp-protocol`, added by
yalc. `src/views` draws the view models and does not depend on VS Code;
`src/client` plugs the server and the pages into the editor. F5 in VS Code
starts a development instance.
