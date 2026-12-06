#!/bin/sh
# Produces, once, a run model the editor reads beside the frozen one: demo-shop orders played for real on a
# scenario that fails and one that sets a failure its When never meets. Its stack is demo-shop's own (Docker); the model is then frozen as a fixture.
set -e
LIBRARY=${SEMANTIC_CUCUMBER_REPO:?SEMANTIC_CUCUMBER_REPO names the checkout of the library whose demo-shop orders the editor opens}
HERE=$(cd "$(dirname "$0")" && pwd)
RUN=$HERE/../model-run/orders
COMPOSE=$LIBRARY/apps/demo-shop/docker-compose.yml
rm -rf "$RUN"
mkdir -p "$RUN"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/orders/" "$RUN/"
ln -s "$LIBRARY/node_modules" "$RUN/node_modules"
rm -f "$RUN/../shared"
ln -s "$LIBRARY/apps/demo-shop/shared" "$RUN/../shared"
cp "$HERE/fixtures/model-run/run-findings.feature" "$RUN/test/integration/features/ordering/"
node -e '
const fs = require("fs");
const [file, compose] = process.argv.slice(1);
const config = JSON.parse(fs.readFileSync(file, "utf8"));
config.env.up = `docker compose -f ${compose} up -d --build --wait orders`;
config.env.down = `docker compose -f ${compose} down --volumes`;
fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
' "$RUN/semantic-cucumber.json" "$COMPOSE"
cd "$RUN"
# Into reports/ide, as a run from the editor writes: the model of the full run, with its sequences, stays the one frozen.
node_modules/.bin/semantic-cucumber run --no-serve --reports reports/ide test/integration/features/ordering/run-findings.feature || true
mkdir -p "$HERE/fixtures/workspace/reports/ide"
cp reports/ide/*.model.json "$HERE/fixtures/workspace/reports/ide/"
