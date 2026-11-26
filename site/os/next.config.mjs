// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
/** @type {import('next').NextConfig} */
const config = {
    poweredByHeader: false,
    productionBrowserSourceMaps: false,
    experimental: { cpus: 1 },
    outputFileTracingRoot: import.meta.dirname,
    outputFileTracingIncludes: { "/*": ["./content/en/alpha/*.md"] },
};
export default config;
