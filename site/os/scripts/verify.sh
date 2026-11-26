#!/usr/bin/env bash
# SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
set -euo pipefail
npm ci --ignore-scripts --no-fund
npm audit --audit-level=low
npm test
npm run build
npm run typecheck
npm run lint
./node_modules/.bin/playwright install --with-deps chromium
npm run browser
