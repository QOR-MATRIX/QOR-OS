// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import PrismPreview from "./prism-preview";
import { metadata as pageMeta } from "@/lib/public";
export const metadata = pageMeta(
    "/",
    "QOR OS",
    "Explore Prism, Qreate and the evidence behind the PC Alpha.",
);
export default function Home() {
    return (
        <>
            <section className="hero prism-landing">
                <div className="wrap hero-grid">
                    <div className="intro">
                        <p className="eyebrow">
                            <i />
                            PC ALPHA · IN DEVELOPMENT
                        </p>
                        <h1>Meet <em>Prism.</em></h1>
                        <p className="lead">The QOR OS desktop for games, media and making things. Try the Shelf right here, no installation needed.</p>
                        <div className="actions">
                            <Link className="button" href="/download">
                                Release status <span aria-hidden>↗</span>
                            </Link>
                            <Link className="quiet" href="/developers">
                                Build your first app <span aria-hidden>→</span>
                            </Link>
                        </div>
                    </div>
                    <PrismPreview />
                </div>
            </section>
            <section className="wrap explore">
                <div className="sectionhead">
                    <h2>Inside QOR OS</h2>
                    <Link href="/docs">Search the docs →</Link>
                </div>
                <div className="cards">
                    {[
                        [
                            "↧",
                            "For players",
                            "Find out which games, displays and controllers have evidence.",
                            "/compatibility",
                        ],
                        [
                            "◫",
                            "For creators",
                            "Follow Qreate, the native editor for original games and scenes.",
                            "/news",
                        ],
                        [
                            "⌘",
                            "For developers",
                            "Build Hello Lumen from its editable QML and CMake project.",
                            "/developers",
                        ],
                    ].map(([icon, title, desc, url]) => (
                        <Link className="card" href={url} key={url}>
                            <span className="symbol" aria-hidden>
                                {icon}
                            </span>
                            <h3>{title}</h3>
                            <p>{desc}</p>
                            <span className="go" aria-hidden>
                                ↗
                            </span>
                        </Link>
                    ))}
                </div>
            </section>
            <section className="wrap journal">
                <h2>Development evidence</h2>
                <Link href="/releases/66df3f7">
                    <span className="date">08 NOV 2026</span>
                    <strong>From installer to first boot</strong>
                    <span>Read the VM record →</span>
                </Link>
                <Link href="/compatibility">
                    <span className="date">27 NOV 2026</span>
                    <strong>PC Alpha evidence by feature</strong>
                    <span>See the platform, result and next test →</span>
                </Link>
                <Link href="/news">All QOR News →</Link>
            </section>
            <section className="wrap start-here">
                <div><h2>Get started</h2><p>Explore the PC Alpha guides or read the original installation record.</p></div>
                <Link className="button" href="/docs">Browse guides →</Link>
                <Link className="quiet" href="/install">Installation and recovery →</Link>
            </section>
        </>
    );
}
