#!/bin/sh
# The editor opens a throwaway copy of demo-shop orders: a scenario may write in it, and the library's worktree,
# where another session works, is never touched.
set -e
LIBRARY=${SEMANTIC_CUCUMBER_REPO:?SEMANTIC_CUCUMBER_REPO names the checkout of the library whose demo-shop orders the editor opens}
HERE=$(cd "$(dirname "$0")" && pwd)
WORKSPACE=$HERE/../workspace/orders
rm -rf "$WORKSPACE"
mkdir -p "$WORKSPACE"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/orders/" "$WORKSPACE/"
ln -s "$LIBRARY/node_modules" "$WORKSPACE/node_modules"
rsync -a "$HERE/fixtures/workspace/" "$WORKSPACE/"

# A scenario that changes a setting writes it in the .vscode of the project it opens: each gets a copy of its own.
for COPY in box-lens-off settings-file minimal migrate-written migrate-removed migrate-shared migrate-shared-phrase migrate-own-phrase migrate-cucumber-import migrate-regex definition-checks outline moved-renamed scope-access assistant-variants usage-lenses no-steps-file completion analysis-problems new-use-case new-use-case-call new-use-case-completion new-use-case-completion-call definition-written definition-saved with-cucumber; do
  rm -rf "$WORKSPACE-$COPY"
  rsync -a --exclude node_modules "$WORKSPACE/" "$WORKSPACE-$COPY/"
  ln -s "$LIBRARY/node_modules" "$WORKSPACE-$COPY/node_modules"
done
# A steps file that performs a use case nobody declared yet, kept out of the other copies, whose problems it would change.
for COPY in new-use-case new-use-case-call; do rsync -a "$HERE/fixtures/new-use-case/" "$WORKSPACE-$COPY/"; done
# A steps file whose performs( names nothing yet, where the completion offers a new use case.
for COPY in new-use-case-completion new-use-case-completion-call; do rsync -a "$HERE/fixtures/new-use-case-completion/" "$WORKSPACE-$COPY/"; done
# A plain step a scenario still legacy plays too, a regular expression quoted before a plain step, two checks nothing defines,
# a step two definitions read and a second When:
# each in the copy whose scenario needs it, where the other scenarios would read it as their own.
for COPY in migrate-shared migrate-shared-phrase migrate-own-phrase migrate-cucumber-import migrate-regex definition-checks outline moved-renamed scope-access assistant-variants usage-lenses analysis-problems; do rsync -a "$HERE/fixtures/$COPY/" "$WORKSPACE-$COPY/"; done
# A project whose definitions are not written yet: the assistant writes its first steps file.
rm -rf "$WORKSPACE-no-steps-file/test/integration/steps"
# The official Cucumber extension reads only the paths it is given: here, those of orders.
rsync -a "$HERE/fixtures/with-cucumber/" "$WORKSPACE-with-cucumber/"

# A copy whose `semantic-cucumber run` writes a real run's model instead of starting the Docker stack of demo-shop.
REAL_PACKAGE="$LIBRARY/node_modules/@semantic-cucumber/cucumber"
for RUN_COPY in "$WORKSPACE-ide-run-gutter" "$WORKSPACE-ide-run-badge" "$WORKSPACE-ide-run-full-model" "$WORKSPACE-ide-run-stop"; do
  rm -rf "$RUN_COPY"
  rsync -a --exclude node_modules --exclude reports/ide "$WORKSPACE/" "$RUN_COPY/"
  mkdir -p "$RUN_COPY/node_modules/@semantic-cucumber/cucumber/bin"
  for ENTRY in $(ls -A "$LIBRARY/node_modules"); do
    [ "$ENTRY" = "@semantic-cucumber" ] || ln -s "$LIBRARY/node_modules/$ENTRY" "$RUN_COPY/node_modules/$ENTRY"
  done
  for ENTRY in $(ls -A "$LIBRARY/node_modules/@semantic-cucumber"); do
    [ "$ENTRY" = "cucumber" ] || ln -s "$LIBRARY/node_modules/@semantic-cucumber/$ENTRY" "$RUN_COPY/node_modules/@semantic-cucumber/$ENTRY"
  done
  for ENTRY in $(ls -A "$REAL_PACKAGE"); do
    [ "$ENTRY" = "bin" ] || ln -s "$REAL_PACKAGE/$ENTRY" "$RUN_COPY/node_modules/@semantic-cucumber/cucumber/$ENTRY"
  done
  sed -e "s#__RUN_MODEL__#$HERE/fixtures/workspace/reports/ide/demo-shop-orders.model.json#" -e "s#__LIBRARY_BIN__#$REAL_PACKAGE/bin/semantic-cucumber.js#" \
    "$HERE/fixtures/ide-run/semantic-cucumber.js" > "$RUN_COPY/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js"
done

# A front, demo-shop's storefront, with a check nothing defines and a use case nobody declared yet.
FRONT=$HERE/../workspace/storefront
rm -rf "$FRONT"
mkdir -p "$FRONT"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/storefront/" "$FRONT/"
ln -s "$LIBRARY/node_modules" "$FRONT/node_modules"
rsync -a "$HERE/fixtures/workspace/.vscode" "$FRONT/"
rsync -a "$HERE/fixtures/front/" "$FRONT/"
# The same front, where a scenario writes a definition.
rm -rf "$FRONT-definition-written"
rsync -a --exclude node_modules "$FRONT/" "$FRONT-definition-written/"
ln -s "$LIBRARY/node_modules" "$FRONT-definition-written/node_modules"
# The same front, its model as a run that played every row of an Outline but one leaves it: the row stays known, unplayed.
rm -rf "$FRONT-one-row-unplayed"
rsync -a --exclude node_modules "$FRONT/" "$FRONT-one-row-unplayed/"
ln -s "$LIBRARY/node_modules" "$FRONT-one-row-unplayed/node_modules"
node -e '
const fs = require("node:fs");
const [file, unplayed] = process.argv.slice(1);
const model = JSON.parse(fs.readFileSync(file, "utf8"));
model.run.runs = model.run.runs.filter((run) => run.scenario !== unplayed);
fs.writeFileSync(file, JSON.stringify(model));
' "$FRONT-one-row-unplayed/reports/demo-shop-storefront.model.json" "A visitor asking for an order must sign in first"

# A service the events of orders trigger, demo-shop's shipping, with the model of a real run and an event nothing receives yet.
SHIPPING=$HERE/../workspace/shipping
rm -rf "$SHIPPING"
mkdir -p "$SHIPPING"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/shipping/" "$SHIPPING/"
ln -s "$LIBRARY/node_modules" "$SHIPPING/node_modules"
rsync -a "$HERE/fixtures/workspace/.vscode" "$SHIPPING/"
rsync -a "$HERE/fixtures/shipping/" "$SHIPPING/"
# The actors of demo-shop sign their tokens with its shared code, beside the services.
rm -f "$HERE/../workspace/shared"
ln -s "$LIBRARY/apps/demo-shop/shared" "$HERE/../workspace/shared"

# demo-shop's tutorial "Migrate my first scenario" once init and migrate-expressions have run, as the documentation
# has it before migrating: no system and no actor type declared yet. Frozen from what those commands wrote.
TUTORIAL=$HERE/../workspace/tutorial
rm -rf "$TUTORIAL"
mkdir -p "$TUTORIAL"
rsync -a "$HERE/fixtures/tutorial-initialised/" "$TUTORIAL/"
ln -s "$LIBRARY/node_modules" "$TUTORIAL/node_modules"
rsync -a "$HERE/fixtures/workspace/.vscode" "$TUTORIAL/"

# Projects the editor cannot serve, away from any node_modules a parent folder would lend them.
TEMPORARY=${TMPDIR:-/tmp}
UNSERVED=${TEMPORARY%/}/semantic-cucumber-ide-web/unserved
rm -rf "$UNSERVED"
mkdir -p "$UNSERVED"
rsync -a "$HERE/fixtures/unserved/" "$UNSERVED/"
ln -s "$LIBRARY/node_modules" "$UNSERVED/node-not-found/node_modules"
