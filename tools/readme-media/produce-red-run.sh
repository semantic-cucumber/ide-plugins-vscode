#!/bin/sh
# Plays, for real on demo-shop's Docker stack, the scenario the README's « from red to the cause » animation runs:
# a refund the payment provider cannot make. Its model is what the editor's run then writes, without Docker.
set -e
LIBRARY=${SEMANTIC_CUCUMBER_REPO:?SEMANTIC_CUCUMBER_REPO names the checkout of the library whose demo-shop orders is played}
HERE=$(cd "$(dirname "$0")" && pwd)
OUTPUT=${1:?Usage: produce-red-run.sh <folder of the run>}
rm -rf "$OUTPUT"
mkdir -p "$OUTPUT"
rsync -a --exclude node_modules --exclude reports "$LIBRARY/apps/demo-shop/orders/" "$OUTPUT/orders/"
ln -s "$LIBRARY/node_modules" "$OUTPUT/orders/node_modules"
ln -s "$LIBRARY/apps/demo-shop/shared" "$OUTPUT/shared"
cp "$HERE/refund-during-outage.feature" "$OUTPUT/orders/test/integration/features/ordering/"
# The service runs on the host, instrumented by @semantic-cucumber/otel, so that the run carries its sequence:
# the same configuration as the library's report mutations give it.
(cd "$LIBRARY" && npx tsx -e '
import fs from "node:fs";
import path from "node:path";
import { publishedPortOf, tracedConfiguration } from "./tools/report-mutations/traced-service.ts";
const [service, library] = process.argv.slice(1);
const file = path.join(service, "semantic-cucumber.json");
const original = JSON.parse(fs.readFileSync(file, "utf8"));
const composeFile = path.join(library, "apps/demo-shop/docker-compose.yml");
const traced = tracedConfiguration(original, {
  tool: path.join(library, "tools/report-mutations/traced-service.ts"),
  composeFile,
  service: "orders",
  serviceFolder: service,
  traceFile: path.join(service, "reports/ide/sequence.ndjson"),
  port: publishedPortOf(composeFile, "orders"),
});
traced.env.down = `docker compose -f ${composeFile} down --volumes`;
fs.writeFileSync(file, JSON.stringify(traced, null, 2) + "\n");
' "$OUTPUT/orders" "$LIBRARY")
cd "$OUTPUT/orders"
node_modules/.bin/semantic-cucumber run --no-serve --reports reports/ide test/integration/features/ordering/refund-during-outage.feature || true
