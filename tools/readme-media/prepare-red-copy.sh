#!/bin/sh
# A copy of orders whose `semantic-cucumber run` writes the model produce-red-run.sh played, for the animation
# « from red to the cause ».
set -e
LIBRARY=${SEMANTIC_CUCUMBER_REPO:?SEMANTIC_CUCUMBER_REPO names the checkout of the library}
HERE=$(cd "$(dirname "$0")" && pwd)
MODEL=${1:?Usage: prepare-red-copy.sh <model of the red run> <copy>}
COPY=${2:?Usage: prepare-red-copy.sh <model of the red run> <copy>}
REAL_PACKAGE="$LIBRARY/node_modules/@semantic-cucumber/cucumber"
rm -rf "$COPY"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/orders/" "$COPY/"
mkdir -p "$COPY/.vscode" "$COPY/node_modules/@semantic-cucumber/cucumber/bin"
cp "$HERE/readme-settings.json" "$COPY/.vscode/settings.json"
cp "$HERE/refund-during-outage.feature" "$COPY/test/integration/features/ordering/"
for ENTRY in $(ls -A "$LIBRARY/node_modules"); do
  [ "$ENTRY" = "@semantic-cucumber" ] || ln -s "$LIBRARY/node_modules/$ENTRY" "$COPY/node_modules/$ENTRY"
done
for ENTRY in $(ls -A "$LIBRARY/node_modules/@semantic-cucumber"); do
  [ "$ENTRY" = "cucumber" ] || ln -s "$LIBRARY/node_modules/@semantic-cucumber/$ENTRY" "$COPY/node_modules/@semantic-cucumber/$ENTRY"
done
for ENTRY in $(ls -A "$REAL_PACKAGE"); do
  [ "$ENTRY" = "bin" ] || ln -s "$REAL_PACKAGE/$ENTRY" "$COPY/node_modules/@semantic-cucumber/cucumber/$ENTRY"
done
sed -e "s#__RUN_MODEL__#$MODEL#" -e "s#__LIBRARY_BIN__#$REAL_PACKAGE/bin/semantic-cucumber.js#" \
  "$HERE/played-run.js" > "$COPY/node_modules/@semantic-cucumber/cucumber/bin/semantic-cucumber.js"
