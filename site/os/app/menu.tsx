// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import Link from "next/link";
import { useRef } from "react";
import { navigation } from "@/lib/public";
export default function SiteMenu() {
    const menu = useRef<HTMLDetailsElement>(null);
    function close() {
        if (menu.current) menu.current.open = false;
    }
    return (
        <details
            ref={menu}
            className="menu"
            onKeyDown={(e) => {
                if (e.key === "Escape") {
                    close();
                    menu.current?.querySelector("summary")?.focus();
                }
            }}
        >
            <summary><span className="shelf-grip" aria-hidden="true" />Menu</summary>
            <nav
                aria-label="All pages"
                onClick={(e) => {
                    if ((e.target as Element).closest("a")) close();
                }}
            >
                {navigation.map(([url, label]) => (
                    <Link key={url} href={url}>
                        {label}
                    </Link>
                ))}
                <Link href="/docs">Search docs</Link>
            </nav>
        </details>
    );
}
