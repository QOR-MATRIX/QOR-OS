// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import test from "node:test";
import assert from "node:assert/strict";
import { Conversations } from "../lib/conversations.mjs";
function socket() {
    return {
        sent: [],
        closed: false,
        send(raw) {
            this.sent.push(JSON.parse(raw));
        },
        close() {
            this.closed = true;
        },
        frame(f) {
            this.onmessage({ data: JSON.stringify(f) });
        },
    };
}
const welcome = {
    type: "welcome",
    version: 1,
    rooms: [{ id: "r", name: "Group", unread: 2 }],
};
test("same-service requests wait for welcome and correlate success or refusal", () => {
    let seen;
    const c = new Conversations((v) => {
            seen = v;
        }),
        s = socket();
    c.connect(() => s);
    assert.equal(c.send("messages.send", { room: "r", body: "hello" }), false);
    s.frame(welcome);
    assert.equal(seen.rooms[0].unread, 2);
    assert.ok(c.send("messages.send", { room: "r", body: "hello" }));
    assert.deepEqual(s.sent[0], {
        type: "req",
        id: 1,
        method: "messages.send",
        params: { room: "r", body: "hello" },
    });
    s.frame({ type: "err", id: 1 });
    assert.equal(seen.feedback, "Request declined");
    c.send("dm.open", { qor_id: "fixture" });
    s.frame({ type: "res", id: 2, result: {} });
    assert.equal(s.sent.at(-1).method, "rooms.list");
    assert.equal(c.send("moderation.ban", {}), false);
});
test("private messages and late welcomes clear on reconnect, account switch and sign-out", () => {
    let seen;
    const c = new Conversations((v) => {
            seen = v;
        }),
        a = socket(),
        b = socket();
    c.connect(() => a);
    a.frame(welcome);
    a.frame({
        type: "event",
        event: "message.created",
        data: { message: { id: "m", room: "unknown", body: "outside" } },
    });
    assert.equal(seen.messages.length, 0);
    a.frame({
        type: "event",
        event: "message.created",
        data: { message: { id: "m", room: "r", body: "local fixture" } },
    });
    assert.equal(seen.messages.length, 1);
    c.connect(() => b);
    assert.equal(a.closed, true);
    a.frame(welcome);
    assert.equal(seen.state, "connecting");
    assert.deepEqual(seen.messages, []);
    b.frame(welcome);
    b.onclose();
    assert.equal(seen.state, "disconnected");
    assert.deepEqual(seen.rooms, []);
    c.close();
    b.frame(welcome);
    assert.equal(seen.state, "signed_out");
});
