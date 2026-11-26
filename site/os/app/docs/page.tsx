// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import { topics, source, type Topic } from "@/lib/docs";
import { metadata as pageMeta } from "@/lib/public";
export const metadata = pageMeta(
    "/docs",
    "Documentation",
    "Search the public PC Alpha guides.",
);
export default async function Docs({
    searchParams,
}: {
    searchParams: Promise<{ q?: string | string[] }>;
}) {
    const query = (await searchParams).q;
    const q = typeof query === "string" ? query.trim().slice(0, 120) : "";
    const words = q.toLowerCase().split(/\s+/);
    const items = await Promise.all(
        (Object.keys(topics) as Topic[]).map(async (key) => ({
            key,
            item: topics[key],
            body: await source(key),
        })),
    );
    const hits = items.filter(({ item, body }) =>
        words.every((w) =>
            (item.title + " " + item.summary + " " + body)
                .toLowerCase()
                .includes(w),
        ),
    );
    return (
        <section className="wrap paper">
            <p className="eyebrow ink">PC ALPHA</p>
            <h1>Documentation</h1>
            <form action="/docs" className="search">
                <label htmlFor="q">Search guides</label>
                <div>
                    <input
                        id="q"
                        name="q"
                        defaultValue={q}
                        maxLength={120}
                        type="search"
                    />
                    <button className="button">Search</button>
                </div>
            </form>
            <div className="rows">
                {hits.map(({ key, item }) => (
                    <Link key={key} href={"/" + key}>
                        <h2>{item.title}</h2>
                        <p>{item.summary}</p>
                    </Link>
                ))}
            </div>
            {!hits.length && (
                <p>
                    No matching guides.{" "}
                    <Link href="/docs">Show all guides</Link>
                </p>
            )}
        </section>
    );
}
