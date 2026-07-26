#!/usr/bin/env bash
#
# Conductor workspace setup for a React/TypeScript project — runs when a workspace is created.
set -euo pipefail

if [ -f package.json ]; then
    npm install
fi
