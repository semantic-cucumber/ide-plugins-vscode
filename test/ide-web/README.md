# The extension in VS Code, played by semantic-cucumber

Integration tests that play the extension the way an author uses it: in a real VS Code, served in a
browser (`code-server`), driven by semantic-cucumber itself with its replay. The scenarios name what
they touch by role and accessible name, as a screen reader or a voice command would. Each one opens a
throwaway copy of a demo-shop project, taken from the library's checkout: orders, a back, most of the time;
the storefront, a front; shipping, which the events of orders trigger; and the tutorial « Migrate my first
scenario » as init leaves it, which declares no system and no type of actor yet.

`test/integration/` beside this folder holds the extension's own tests, run by `@vscode/test-electron`.

## What it needs

- A checkout of the library, built, its `node_modules` installed: `SEMANTIC_CUCUMBER_REPO` names it.
- The VS Code server in `.vscode-test/web/vscode-server-darwin-arm64-web` at the root of this
  repository, and the extension installed in `.vscode-test/web/extensions`:

  ```bash
  npm run package
  .vscode-test/web/vscode-server-darwin-arm64-web/bin/code-server --accept-server-license-terms \
    --extensions-dir .vscode-test/web/extensions --install-extension semantic-cucumber-vscode-0.1.0.vsix
  ```

- Port 8123 free: the run starts the server there.

## Run

```bash
export SEMANTIC_CUCUMBER_REPO=/path/to/semantic-cucumber
cd test/ide-web/project
npm run link-library      # once: the project uses the library's modules
npm run ti                # every scenario, about 15 minutes
npm run ti -- test/integration/features/editor/box.feature
```

`prepare-workspace.sh` runs as the environment's `up`: it copies orders into `../workspace/`, one copy
per scenario that writes into the project, and the projects the editor cannot serve into the temporary
folder, away from any `node_modules` a parent folder would lend them.

### Beside the official Cucumber extension

That extension reports every step of any feature opened as undefined, which the other scenarios would
read as their own. It has its own extensions folder and its own run:

```bash
cp -R .vscode-test/web/extensions .vscode-test/web/extensions-with-cucumber
.vscode-test/web/vscode-server-darwin-arm64-web/bin/code-server --accept-server-license-terms \
  --extensions-dir .vscode-test/web/extensions-with-cucumber --install-extension CucumberOpen.cucumber-official
npm run ti:with-cucumber
```

## What the scenarios rely on

- **The expectations come from the README of the extension, the library's documentation and the
  features of orders**, never from what a run printed.
- **`known-defects.feature` is red on purpose.** Each scenario says what should be, and fails until the
  defect is corrected. Elsewhere, a scenario finds an element by a name that contains its label, so that
  these defects do not hide the behaviour it checks.
- **The run models are real ones.** `fixtures/workspace/reports/demo-shop-orders.model.json` is a full run of
  orders, `fixtures/front/reports/` one of the storefront and `fixtures/shipping/reports/` one of shipping,
  each played on demo-shop's Docker stack. `fixtures/workspace/reports/ide/` comes from `produce-run-model.sh`,
  a real run of `run-findings.feature`: a scenario that fails, and a failure put down and never met. A fix
  that reads something new of a run is seen only once that model is produced again.
- **A run that played part of a suite is made from a real one.** `storefront-one-row-unplayed` is the
  storefront with its real model, less the run of one example row, its analysis kept: what a run of a few
  rows from the IDE leaves. `prepare-workspace.sh` takes that row out.
- **A check of absence waits for what it would read.** The editor draws badges and lenses once its
  server answers: a scenario that checks one is missing first checks one that is there, in the same file.
- **A run from the IDE needs no Docker.** Its copies of orders get a `semantic-cucumber` whose `run`
  writes that real model where the extension says, and whose `env down` stops a pretended kept
  environment (`fixtures/ide-run/semantic-cucumber.js`). Every other command is the library's.
- **Autosave is off in the projects opened**, as in a desktop VS Code: a browser's VS Code saves after a
  delay, which hid that the assistant does not save what it writes.
- **The keyboard layout of the browser decides what a shortcut with a letter does.** The scenarios open
  the palette with F1 and quick fixes from the hover or the palette.
- **The tutorial after init is frozen** in `fixtures/tutorial-initialised/`, as `init` and
  `migrate-expressions` wrote it: it has no use case, so no lens tells its server answered, and the
  scenarios wait for the count of semantic steps in the status bar instead.
- **VS Code draws only the lines in view.** A lens lower in a file is reached through its declaration
  (`@name` in the palette).
- **An absence is read throughout a delay**, never once: a lens is drawn again a moment after its feature
  comes back in view.
