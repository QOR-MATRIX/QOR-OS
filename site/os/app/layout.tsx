// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { navigation, origin } from "@/lib/public";
import SiteMenu from "./menu";
import Connectivity from "./connectivity";
import "./style.css";

export const metadata: Metadata = {
    metadataBase: new URL(origin),
    title: { default: "QOR OS", template: "%s · QOR OS" },
    description:
        "The PC desktop for players and makers. Follow the private Alpha and explore Prism and Qreate.",
    icons: { icon: "/media/qor-mark.png" },
};
export default async function Layout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    await connection(); // Each document receives a fresh script nonce.
    return (
        <html lang="en">
            <body>
                <a className="skip" href="#main">
                    Skip to content
                </a>
                <header className="top">
                    <div className="wrap mast">
                        <Link
                            className="brand"
                            href="/"
                            aria-label="QOR OS home"
                        >
                            <Image
                                src="/media/qor-mark.png"
                                width={33}
                                height={33}
                                unoptimized
                                alt=""
                            />
                            QOR OS
                        </Link>
                        <nav aria-label="Main" className="wide">
                            {navigation.slice(0, 4).map(([url, label]) => (
                                <Link key={url} href={url}>
                                    {label}
                                </Link>
                            ))}
                        </nav>
                        <div className="tools">
                            <Link className="idlink" href="/account">
                                QOR ID <span aria-hidden>↗</span>
                            </Link>
                            <SiteMenu />
                        </div>
                    </div>
                </header>
                <Connectivity />
                <main id="main" tabIndex={-1}>
                    {children}
                </main>
                <footer>
                    <div className="wrap foot">
                        <div>
                            <Link className="brand" href="/">
                                QOR OS
                            </Link>
                            <p>QOROS.info</p>
                        </div>
                        <nav aria-label="Footer">
                            {navigation.map(([url, label]) => (
                                <Link key={url} href={url}>
                                    {label}
                                </Link>
                            ))}
                            <Link href="/docs">Search docs</Link>
                            <Link href="/account">QOR ID</Link>
                        </nav>
                    </div>
                </footer>
            </body>
        </html>
    );
}
