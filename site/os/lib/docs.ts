// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";

// Only checked-in editorial sources may enter this renderer.
export const topics = {
    api: {
        title: "Preview API reference",
        summary:
            "Look up intents, Kit styling and API compatibility for the starter app.",
    },
    install: {
        title: "Installation & recovery",
        summary:
            "Backups, ISO verification, VM trials, offline install, upgrades and recovery.",
    },
    developers: {
        title: "Developer quickstart",
        summary:
            "Build and debug the Hello Lumen template with QOR.Kit, Qt and CMake.",
    },
    compatibility: {
        title: "Compatibility",
        summary:
            "Graphics, controllers, displays, media formats and game compatibility evidence.",
    },
    security: {
        title: "Security",
        summary:
            "Private reporting routes, scope, response times and researcher credit.",
    },
    support: {
        title: "Support & status",
        summary:
            "Installation help, account issues, private diagnostics and service availability.",
    },
    community: {
        title: "Community",
        summary: "The forum, moderation and QOR ID community access.",
    },
    news: {
        title: "QOR News",
        summary: "Development changes, engineering evidence and release notes.",
    },
} as const;
export type Topic = keyof typeof topics;
export function isTopic(value: string): value is Topic {
    return Object.hasOwn(topics, value);
}
export function source(topic: Topic) {
    return readFile(
        path.join(process.cwd(), "content/en/alpha", topic + ".md"),
        "utf8",
    );
}
export async function article(topic: Topic) {
    const html = await marked.parse(await source(topic));
    // A wide evidence table stays reachable by keyboard on a narrow screen.
    return html.replaceAll("<table>", '<div class="table-scroll" role="region" aria-label="Evidence table" tabindex="0"><table>')
        .replaceAll("</table>", "</table></div>");
}
