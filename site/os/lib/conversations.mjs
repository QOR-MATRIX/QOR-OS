// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// A same-origin relay performs the upstream hello. Nothing here takes a bearer token.
const commands = new Set([
    "rooms.list",
    "rooms.create",
    "rooms.invite",
    "dm.open",
    "messages.history",
    "messages.read",
    "messages.send",
    "block",
    "report",
]);
export class Conversations {
    socket = null;
    next = 0;
    pending = new Map();
    constructor(render) {
        this.render = render;
    }
    clear(state) {
        this.state = state;
        this.rooms = [];
        this.messages = [];
        this.feedback = "";
        this.pending.clear();
        this.publish();
    }
    publish() {
        this.render({
            state: this.state,
            rooms: [...this.rooms],
            messages: [...this.messages],
            feedback: this.feedback,
        });
    }
    close() {
        const old = this.socket;
        this.socket = null;
        old?.close();
        this.clear("signed_out");
    }
    connect(open) {
        this.close();
        this.clear("connecting");
        const ws = open();
        this.socket = ws;
        ws.onclose = () => {
            if (this.socket === ws) {
                this.socket = null;
                this.clear("disconnected");
            }
        };
        ws.onerror = () => {
            if (this.socket === ws) {
                this.socket = null;
                ws.close();
                this.clear("disconnected");
            }
        };
        ws.onmessage = (event) => {
            if (this.socket !== ws) return;
            let f;
            try {
                if (typeof event.data !== "string" || event.data.length > 65536)
                    throw Error();
                f = JSON.parse(event.data);
                if (!f || typeof f !== "object") throw Error();
            } catch {
                ws.onerror();
                return;
            }
            if (
                f.type === "welcome" &&
                this.state === "connecting" &&
                f.version === 1 &&
                Array.isArray(f.rooms)
            ) {
                this.rooms = this.roomList(f.rooms);
                this.state = "ready";
            } else if (this.state !== "ready") {
                ws.onerror();
                return;
            } else if (f.type === "res" || f.type === "err") {
                const req = this.pending.get(f.id);
                if (!req) return;
                this.pending.delete(f.id);
                this.feedback =
                    f.type === "err" ? "Request declined" : "Request completed";
                if (
                    f.type === "res" &&
                    req.method === "rooms.list" &&
                    Array.isArray(f.result?.rooms)
                )
                    this.rooms = this.roomList(f.result.rooms);
                if (
                    f.type === "res" &&
                    ["dm.open", "rooms.create"].includes(req.method)
                )
                    this.send("rooms.list", {});
                if (
                    f.type === "res" &&
                    req.method === "messages.history" &&
                    Array.isArray(f.result?.messages)
                )
                    this.messages = f.result.messages
                        .filter(
                            (m) =>
                                m.room === req.params.room &&
                                typeof m.body === "string",
                        )
                        .slice(-100);
                if (f.type === "res" && req.method === "messages.read")
                    this.send("rooms.list", {});
            } else if (f.type === "event" && f.event === "message.created") {
                const m = f.data?.message;
                if (
                    m &&
                    typeof m.body === "string" &&
                    this.rooms.some((r) => r.id === m.room)
                ) {
                    this.messages = [
                        ...this.messages.filter((x) => x.id !== m.id),
                        m,
                    ].slice(-100);
                    this.send("rooms.list", {});
                }
            }
            this.publish();
        };
    }
    roomList(list) {
        return list
            .filter(
                (r) =>
                    r && typeof r.id === "string" && typeof r.name === "string",
            )
            .map((r) => ({
                id: r.id,
                name: r.name,
                lastSeq: Number.isSafeInteger(r.last_seq) ? r.last_seq : 0,
                unread: Number.isSafeInteger(r.unread) ? r.unread : 0,
            }));
    }
    send(method, params) {
        if (
            this.state !== "ready" ||
            !this.socket ||
            !commands.has(method) ||
            this.pending.size >= 64
        )
            return false;
        const id = ++this.next;
        this.pending.set(id, { method, params });
        try {
            this.socket.send(
                JSON.stringify({ type: "req", id, method, params }),
            );
        } catch {
            this.socket.onerror();
            return false;
        }
        this.feedback = "Waiting for server";
        this.publish();
        return true;
    }
}
