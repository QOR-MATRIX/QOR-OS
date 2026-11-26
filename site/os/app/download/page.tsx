// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import { metadata as pageMeta } from "@/lib/public";
export const metadata = pageMeta(
    "/download",
    "Download & archive",
    "Availability and recorded x86-64 VM experiments.",
);
export default function Downloads() {
    return (
        <section className="wrap paper narrow">
            <p className="eyebrow ink">RELEASE CHANNELS</p>
            <h1>Download QOR OS</h1>
            <p className="standfirst">
                The PC Alpha is in development. There is no public installation
                image or SDK archive yet.
            </p>
            <div className="note">
                <strong>Standard</strong>
                <p>
                    Public releases and verification instructions will be
                    available here without an account.
                </p>
            </div>
            <h2>Experimental archive</h2>
            <Link className="record" href="/releases/66df3f7">
                <span className="date">08 NOV 2026</span>
                <strong>Graphical VM installation</strong>
                <span>x86-64 · Private evidence →</span>
            </Link>
            <p>
                <Link href="/install">
                    Read the install and recovery guide →
                </Link>
            </p>
        </section>
    );
}
