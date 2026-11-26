// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// Audited public inputs only. The OS website does not enumerate private build receipts.
import { copyFileSync, mkdirSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "../../..");
const dest = resolve(root, "site/os/public/media");
mkdirSync(dest, { recursive: true });
if (realpathSync(dest) !== dest) throw new Error("Unexpected media directory");
const assets = {
    "desktop.webp": "docs/images/desktop.webp",
    "beam.webp": "docs/images/beam.webp",
    "qor-mark.png": "kit/branding/qor-mark.png",
    "barlow.woff2": "site/fonts/barlow-latin-400-normal.woff2",
    "barlow-semibold.woff2": "site/fonts/barlow-latin-600-normal.woff2",
    "plex-mono.woff2": "site/fonts/ibm-plex-mono-latin-400-normal.woff2",
    "Barlow-OFL.txt": "site/licenses/Barlow-OFL.txt",
    "IBMPlexMono-OFL.txt": "site/licenses/IBMPlexMono-OFL.txt",
};
for (const [name, path] of Object.entries(assets))
    copyFileSync(resolve(root, path), resolve(dest, name));
