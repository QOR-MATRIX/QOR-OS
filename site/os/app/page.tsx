// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import Image from "next/image";
import { metadata as pageMeta } from "@/lib/public";
export const metadata = pageMeta(
    "/",
    "QOR OS",
    "Explore Prism, Qreate and the evidence behind the PC Alpha.",
);
export default function Home() {
    return (
        <>
            <section className="hero">
                <div className="wrap hero-grid">
                    <div className="intro">
                        <p className="eyebrow">
                            <i />
                            PC ALPHA · IN DEVELOPMENT
                        </p>
                        <h1>
                            A desktop for
                            <br />
                            <em>players</em> and <br />
                            makers.
                        </h1>
                        <p className="lead">
                            Prism brings your games, media and creative tools
                            into one native Linux desktop.
                        </p>
                        <div className="actions">
                            <Link className="button" href="/download">
                                Release status <span aria-hidden>↗</span>
                            </Link>
                            <Link className="quiet" href="/developers">
                                Build your first app <span aria-hidden>→</span>
                            </Link>
                        </div>
                    </div>
                    <figure className="desk">
                        <div className="screen">
                            <Image
                                src="/media/desktop.webp"
                                alt="Prism’s music player, glass panels and app shelf in a desktop simulation"
                                width={1924}
                                height={1055}
                                unoptimized
                                priority
                            />
                        </div>
                        <figcaption>
                            <span className="tick" />
                            Prism desktop{" "}
                            <span>Archived simulator capture</span>
                        </figcaption>
                    </figure>
                </div>
            </section>
            <section className="wrap explore">
                <div className="sectionhead">
                    <h2>Explore QOR OS</h2>
                    <Link href="/docs">Search the docs →</Link>
                </div>
                <div className="cards">
                    {[
                        [
                            "↧",
                            "Installation guide",
                            "Follow the private VM install and its recovery checks.",
                            "/install",
                        ],
                        [
                            "◫",
                            "Compatibility",
                            "See exactly which systems and inputs have evidence.",
                            "/compatibility",
                        ],
                        [
                            "⌘",
                            "Developer quickstart",
                            "Open the original Hello Lumen app and build it in-tree.",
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
                <h2>From development</h2>
                <Link href="/releases/66df3f7">
                    <span className="date">08 NOV 2026</span>
                    <strong>From installer to first boot</strong>
                    <span>Read the VM record →</span>
                </Link>
                <Link href="/news">All QOR News →</Link>
            </section>
        </>
    );
}
