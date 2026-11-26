// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import Link from "next/link";
export default function NotFound() {
    return (
        <section className="wrap paper narrow">
            <h1>Page unavailable</h1>
            <p>This address does not match a published guide or release.</p>
            <Link href="/docs">Search documentation →</Link>
        </section>
    );
}
