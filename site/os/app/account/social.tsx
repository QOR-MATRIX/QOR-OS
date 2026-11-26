// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
"use client";
import { useEffect, useRef, useState } from "react";
import { Conversations } from "@/lib/conversations.mjs";
type Snapshot = {
    state: string;
    rooms: { id: string; name: string; unread: number; lastSeq: number }[];
    messages: { id: string; room: string; author: string; body: string }[];
    feedback: string;
};
export default function Social() {
    const [snap, render] = useState<Snapshot>({
        state: "disconnected",
        rooms: [],
        messages: [],
        feedback: "",
    });
    const [room, setRoom] = useState(""),
        [draft, setDraft] = useState(""),
        [peer, setPeer] = useState("");
    const client = useRef<Conversations | null>(null);
    useEffect(() => {
        const live = new Conversations((s: Snapshot) => render(s));
        client.current = live;
        const clear = () => {
            live.close();
            setRoom("");
            setDraft("");
            setPeer("");
        };
        window.addEventListener("pagehide", clear);
        return () => {
            window.removeEventListener("pagehide", clear);
            live.close();
            client.current = null;
        };
    }, []);
    function connect() {
        setRoom("");
        setDraft("");
        setPeer("");
        client.current?.connect(
            () =>
                new WebSocket(
                    (location.protocol === "https:" ? "wss:" : "ws:") +
                        "//" +
                        location.host +
                        "/api/social/socket",
                ),
        );
    }
    const active = snap.state === "ready";
    return (
        <section>
            <h3>Conversations</h3>
            <p role="status">
                {snap.state} {snap.feedback}
            </p>
            <button onClick={connect}>Connect or reconnect</button>
            {active && (
                <>
                    <label>
                        Room{" "}
                        <select
                            value={room}
                            onChange={(e) => {
                                const value = e.target.value;
                                setRoom(value);
                                setDraft("");
                                if (value) {
                                    client.current?.send("messages.history", {
                                        room: value,
                                    });
                                }
                            }}
                        >
                            <option value="">Choose a conversation</option>
                            {snap.rooms.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name} ({r.unread} unread)
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        QOR ID handle or group name{" "}
                        <input
                            value={peer}
                            maxLength={64}
                            onChange={(e) => setPeer(e.target.value)}
                        />
                    </label>
                    <button
                        disabled={!peer}
                        onClick={() =>
                            client.current?.send("dm.open", { qor_id: peer })
                        }
                    >
                        Open direct message
                    </button>
                    <button
                        disabled={!peer}
                        onClick={() =>
                            client.current?.send("rooms.create", {
                                kind: "private",
                                name: peer,
                            })
                        }
                    >
                        Create group
                    </button>
                    <button
                        disabled={!room || !peer}
                        onClick={() =>
                            client.current?.send("rooms.invite", {
                                room,
                                qor_id: peer,
                            })
                        }
                    >
                        Invite handle to selected group
                    </button>
                    {room && (
                        <>
                            <ul>
                                {snap.messages
                                    .filter((m) => m.room === room)
                                    .map((m) => (
                                        <li key={m.id}>
                                            {m.body}{" "}
                                            <button
                                                onClick={() =>
                                                    client.current?.send(
                                                        "block",
                                                        { sub: m.author },
                                                    )
                                                }
                                            >
                                                Block author
                                            </button>{" "}
                                            <button
                                                onClick={() =>
                                                    client.current?.send(
                                                        "report",
                                                        {
                                                            message: m.id,
                                                            reason: "harassment",
                                                        },
                                                    )
                                                }
                                            >
                                                Report harassment
                                            </button>
                                        </li>
                                    ))}
                            </ul>
                            <label>
                                Message{" "}
                                <textarea
                                    value={draft}
                                    maxLength={2000}
                                    onChange={(e) => setDraft(e.target.value)}
                                />
                            </label>
                            <button
                                disabled={!draft.trim()}
                                onClick={() => {
                                    if (
                                        client.current?.send("messages.send", {
                                            room,
                                            body: draft,
                                            nonce: crypto.randomUUID(),
                                        })
                                    )
                                        setDraft("");
                                }}
                            >
                                Send
                            </button>
                            <button
                                onClick={() =>
                                    client.current?.send("messages.read", {
                                        room,
                                        seq: snap.rooms.find(
                                            (r) => r.id === room,
                                        )?.lastSeq,
                                    })
                                }
                            >
                                Mark read
                            </button>
                        </>
                    )}
                </>
            )}
        </section>
    );
}
