// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import type { Metadata } from "next";

export const origin = "https://qoros.info";
export const lab = Object.freeze({
    revision: "66df3f7",
    date: "2026-11-08",
    channel: "Private VM experiment",
    architecture: "x86-64 · UEFI",
    bytes: 3601670144,
    sha256: "9251ca6d0799d987a30962faf32fb0278c9a03697210751cd377f7a2384fc575",
});
export const navigation = [
    ["/download", "Download"],
    ["/news", "What’s new"],
    ["/compatibility", "Compatibility"],
    ["/developers", "Developers"],
    ["/community", "Community"],
    ["/support", "Support"],
    ["/security", "Security"],
] as const;
export function metadata(
    path: string,
    title: string,
    description: string,
): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: {
            type: "website",
            url: path,
            siteName: "QOROS.info",
            title,
            description,
            images: [
                {
                    url: "/media/desktop.webp",
                    alt: "Archived Prism desktop with its music player open",
                },
            ],
        },
    };
}
