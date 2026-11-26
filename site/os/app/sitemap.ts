// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import type { MetadataRoute } from "next";
import { origin } from "@/lib/public";
import { topics } from "@/lib/docs";
export default function sitemap(): MetadataRoute.Sitemap {
    return [
        "/",
        "/download",
        "/docs",
        "/releases/66df3f7",
        ...Object.keys(topics).map((k) => "/" + k),
    ].map((path) => ({ url: origin + path }));
}
