// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default defineConfig([
    ...next,
    ...ts,
    globalIgnores([
        ".next/**",
        "public/media/**",
        "test-results/**",
        "next-env.d.ts",
    ]),
]);
