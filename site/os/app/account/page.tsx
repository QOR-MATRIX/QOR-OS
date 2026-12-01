// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
import Dashboard from "./dashboard";
import { metadata as pageMeta } from "@/lib/public";
export const metadata = {
    ...pageMeta("/account", "QOR ID", "Account and service availability."),
    robots: { index: false, follow: false },
};
export default function Account() {
    return (
        <section className="wrap paper narrow">
            <p className="eyebrow ink">ACCOUNT SERVICES</p>
            <h1>QOR ID</h1>
            <p className="standfirst">
                Check which services are connected. Standard is designed for offline local use.
            </p>
            <Dashboard />
            <div className="rows">
                <section>
                    <h2>Purchases &amp; Devices</h2>
                    <p>
                        Restore Ultimate and Buy Ultimate require a verified
                        service connection. Your device slots and receipts stay
                        private.
                    </p>
                </section>
                <section>
                    <h2>Social</h2>
                    <p>
                        Conversations require an authenticated connection and
                        server welcome.
                    </p>
                </section>
                <section>
                    <h2>Cloud &amp; Sync</h2>
                    <p>
                        File and clip backup requires your opt-in. This preview
                        uploads nothing.
                    </p>
                </section>
            </div>
            <p>
                <Link className="button" href="/install">
                    Continue with Standard
                </Link>
            </p>
            <Link href="/support">Private issue reporting and support →</Link>
        </section>
    );
}
