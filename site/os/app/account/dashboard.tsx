// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useEffect, useRef, useState } from "react";
import Social from "./social";
import Redeem from "./redeem";
type Cloud = {
    enabled: boolean;
    used: number;
    quota: number;
    devices: { name: string; lastSync: string }[];
    history: { id: string; kind: string; date: string }[];
};
type View = {
    queues?: { id: string; role: "support" | "moderator"; state: string }[];
    cloud?: Cloud | null;
    socialAvailable?: boolean;
    owned: boolean;
    csrf: string;
    receipts: { id: string; state: string }[];
    devices: { id: string; state: string }[];
};
export default function Dashboard() {
    const [view, setView] = useState<View | null>(null),
        [notice, setNotice] = useState(""),
        [reload, setReload] = useState(0);
    const epoch = useRef(0);
    useEffect(() => {
        let current = true;
        const controller = new AbortController();
        function clear() {
            epoch.current++;
            current = false;
            controller.abort();
            setView(null);
            setNotice("");
        }
        async function load() {
            try {
                const res = await fetch("/api/account", {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (!current) return;
                if (res.status === 503) {
                    setView(null);
                    return;
                }
                if (res.status === 401) {
                    setView(null);
                    setNotice("You are signed out.");
                    return;
                }
                if (!res.ok) throw Error();
                const data: View = await res.json();
                if (
                    current &&
                    typeof data.csrf === "string" &&
                    Array.isArray(data.receipts) &&
                    Array.isArray(data.devices)
                )
                    setView(data);
            } catch {
                if (current)
                    setNotice("Account service offline. Retry when connected.");
            }
        }
        void load();
        const revoked = new BroadcastChannel("qor-session-lifecycle");
        revoked.onmessage = (e) => {
            if (e.data === "signed_out") {
                clear();
                setNotice("You are signed out.");
            }
        };
        window.addEventListener("pagehide", clear);
        return () => {
            current = false;
            controller.abort();
            revoked.close();
            window.removeEventListener("pagehide", clear);
        };
    }, [reload]);
    async function act(
        action: string,
        params: Record<string, string | boolean> = {},
    ) {
        if (!view) return;
        const ticket = ++epoch.current;
        try {
            const r = await fetch("/api/account", {
                method: "POST",
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                    "X-QOR-CSRF": view.csrf,
                },
                body: JSON.stringify({ action, ...params }),
            });
            if (ticket !== epoch.current) return;
            if (!r.ok) {
                if (r.status === 401) {
                    setView(null);
                    setNotice("You are signed out.");
                    return;
                }
                setNotice(
                    r.status === 403
                        ? "Fresh account confirmation is required."
                        : "The service declined the request.",
                );
                return;
            }
            const result = await r.json();
            if (ticket !== epoch.current) return;
            if (action === "checkout" && result.url) {
                const url = new URL(result.url);
                if (
                    url.origin === "https://checkout.stripe.com" &&
                    !url.username &&
                    !url.password
                )
                    window.location.assign(url.href);
                else setNotice("Checkout is unavailable on this host.");
                return;
            }
            if (action === "logout" || action === "revoke-sessions") {
                setView(null);
                const revoked = new BroadcastChannel("qor-session-lifecycle");
                revoked.postMessage("signed_out");
                revoked.close();
            }
            setNotice(result.state || "Request completed");
            setReload((n) => n + 1);
        } catch {
            setNotice("Connection lost. Check your receipt before retrying.");
        }
    }
    return (
        <div>
            {notice && <p role="status">{notice}</p>}
            {!view ? (
                <>
                    <p>Sign-in is unavailable in this preview.</p>
                    <button
                        className="quiet-button"
                        onClick={() => setReload((n) => n + 1)}
                    >
                        Check service availability
                    </button>
                </>
            ) : (
                <>
                    <h2>Your purchases and devices</h2>
                    <p>
                        {view.owned
                            ? "Ultimate is owned. Restore it from the PC you want to authorize."
                            : "Standard is available offline."}
                    </p>
                    {view.owned ? null : (
                        <button
                            className="button"
                            onClick={() => act("checkout")}
                        >
                            Buy Ultimate
                        </button>
                    )}
                    <Redeem submit={(code) => act("redeem", { code })} />
                    <h3>Receipts</h3>
                    {view.receipts.length ? (
                        <ul>
                            {view.receipts.map((o) => (
                                <li key={o.id}>
                                    {o.id} · {o.state}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>No purchases.</p>
                    )}
                    <h3>Your PCs</h3>
                    {view.devices.map((d) => (
                        <p key={d.id}>
                            {d.id.slice(0, 12)} · {d.state}{" "}
                            {d.state === "authorized" && (
                                <button
                                    onClick={() =>
                                        act("remove", { device: d.id })
                                    }
                                >
                                    Remove this PC
                                </button>
                            )}
                        </p>
                    ))}
                    {view.cloud && (
                        <section>
                            <h3>Cloud &amp; Sync</h3>
                            <p>
                                {view.cloud.used} of {view.cloud.quota} bytes
                                used
                            </p>
                            {view.cloud.devices.map((d) => (
                                <p key={d.name}>
                                    {d.name} · Last sync {d.lastSync}
                                </p>
                            ))}
                            <button
                                onClick={() =>
                                    act("backup-consent", {
                                        enabled: !view.cloud?.enabled,
                                    })
                                }
                            >
                                {view.cloud.enabled
                                    ? "Stop new file and clip backups"
                                    : "Opt in to file and clip backups"}
                            </button>
                            <p>
                                Deleting a backup removes its cloud copy. Local
                                files and game captures stay on the PC.
                            </p>
                            {view.cloud.history.map((b) => (
                                <p key={b.id}>
                                    {b.kind} · {b.date}{" "}
                                    <button
                                        onClick={() =>
                                            act("backup-delete", { id: b.id })
                                        }
                                    >
                                        Delete cloud copy
                                    </button>
                                </p>
                            ))}
                        </section>
                    )}
                    {view.queues && view.queues.length > 0 && (
                        <section>
                            <h3>Assigned staff cases</h3>
                            {view.queues.map((c) => (
                                <p key={c.id}>
                                    {c.role === "support"
                                        ? "Support"
                                        : "Moderator"}{" "}
                                    · {c.id} · {c.state}
                                    <button
                                        onClick={() =>
                                            act(
                                                c.role === "support"
                                                    ? "support-triage"
                                                    : "moderation-triage",
                                                {
                                                    id: c.id,
                                                    state: "in_review",
                                                },
                                            )
                                        }
                                    >
                                        Begin review
                                    </button>
                                    <button
                                        onClick={() =>
                                            act(
                                                c.role === "support"
                                                    ? "support-triage"
                                                    : "moderation-triage",
                                                { id: c.id, state: "closed" },
                                            )
                                        }
                                    >
                                        Close case
                                    </button>
                                </p>
                            ))}
                        </section>
                    )}
                    {view.socialAvailable === true && <Social />}
                    <button onClick={() => act("logout")}>Sign out</button>{" "}
                    <button onClick={() => act("revoke-sessions")}>
                        Revoke all browser sessions
                    </button>
                </>
            )}
        </div>
    );
}
