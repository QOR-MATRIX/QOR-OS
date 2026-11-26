// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { defineConfig } from "@playwright/test";
export default defineConfig({
    testDir: "./browser",
    workers: 1,
    retries: 0,
    use: {
        baseURL: "http://127.0.0.1:3486",
        browserName: "chromium",
        launchOptions: { args: ["--disable-background-networking"] },
    },
    webServer: {
        command:
            "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3486",
        url: "http://127.0.0.1:3486",
        reuseExistingServer: false,
        timeout: 45000,
    },
});
