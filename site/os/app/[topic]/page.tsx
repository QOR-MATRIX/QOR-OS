// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { notFound } from "next/navigation";
import Link from "next/link";
import { topics, isTopic, article } from "@/lib/docs";
import { metadata as pageMeta } from "@/lib/public";
export const dynamicParams = false;
export function generateStaticParams() {
    return Object.keys(topics).map((topic) => ({ topic }));
}
type Props = { params: Promise<{ topic: string }> };
export async function generateMetadata({ params }: Props) {
    const { topic } = await params;
    if (!isTopic(topic)) return {};
    return pageMeta("/" + topic, topics[topic].title, topics[topic].summary);
}
export default async function Document({ params }: Props) {
    const { topic } = await params;
    if (!isTopic(topic)) notFound();
    return (
        <div className="wrap paper">
            <Link className="crumb" href="/docs">
                ← Documentation
            </Link>
            <div className="article-layout">
                <article>
                    <p className="eyebrow ink">PC ALPHA / ENGLISH</p>
                    <h1>{topics[topic].title}</h1>
                    <div
                        className="prose"
                        dangerouslySetInnerHTML={{
                            __html: await article(topic),
                        }}
                    />
                </article>
                <aside>
                    <h2>In the guide</h2>
                    {Object.entries(topics).map(([key, item]) => (
                        <Link
                            key={key}
                            href={"/" + key}
                            aria-current={key === topic ? "page" : undefined}
                        >
                            {item.title}
                        </Link>
                    ))}
                </aside>
            </div>
        </div>
    );
}
