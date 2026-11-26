// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useSyncExternalStore } from "react";
function subscribe(update: () => void) {
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
        window.removeEventListener("online", update);
        window.removeEventListener("offline", update);
    };
}
export default function Connectivity() {
    const online = useSyncExternalStore(
        subscribe,
        () => navigator.onLine,
        () => true,
    );
    return online ? null : (
        <div role="status" className="wrap note">
            You’re offline. This page is still open. New pages and account
            requests need a connection.
        </div>
    );
}
