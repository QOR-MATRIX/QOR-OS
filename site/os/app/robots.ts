// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import type { MetadataRoute } from "next";
import { origin } from "@/lib/public";
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: "*", allow: "/", disallow: ["/account", "/api/"] },
        sitemap: origin + "/sitemap.xml",
    };
}
