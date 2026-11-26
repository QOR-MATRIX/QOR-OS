"use client";
// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
export default function ErrorPage({ reset }: { reset: () => void }) {
    return (
        <section className="wrap paper narrow">
            <h1>This page couldn’t load</h1>
            <p>Try again when your connection is available.</p>
            <button className="button" onClick={reset}>
                Try again
            </button>
        </section>
    );
}
