#!/usr/bin/env bash
# Builds the bank website and the widget into one folder (dist-s3/) for a single S3 bucket:
#   /              → bank website
#   /widget/       → accessibility widget (loaded by the bank page in an iframe)
#   /widget/call/  → the widget's video call page (same app; S3 has no SPA fallback, so it gets its own index.html)
# Both are served from the same origin, so the widget can talk to the host page.
set -euo pipefail
cd "$(dirname "$0")/.."

ORIGIN="${S3_ORIGIN:-http://ucp-mowaamah-poc.s3-website.eu-north-1.amazonaws.com}"

VITE_WIDGET_URL="$ORIGIN/widget/" npm run build -w bank-website
VITE_HOST_ORIGIN="$ORIGIN" npm run build -w accessibility-widget -- --base=/widget/

rm -rf dist-s3
cp -R apps/bank-website/dist dist-s3
cp -R apps/accessibility-widget/dist dist-s3/widget
mkdir -p dist-s3/widget/call
cp dist-s3/widget/index.html dist-s3/widget/call/index.html

echo "Ready: upload the contents of dist-s3/ to the root of the bucket."
