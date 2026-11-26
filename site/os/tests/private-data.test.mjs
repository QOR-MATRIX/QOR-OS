// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import test from "node:test";
import assert from "node:assert/strict";
import { privateAction } from "../server/private-data.mjs";
test("private storage scopes every grant and deletion to the trusted session, opt-in and quota", async () => {
    let consent = false,
        stored = true;
    const owner = { subject: "A" },
        other = { subject: "B" };
    const services = {
        cloud: {
            consent(sub, allow) {
                assert.equal(sub, "A");
                consent = allow;
                return { enabled: allow };
            },
            reserve(sub, kind, bytes, ttl) {
                if (sub !== "A" || !consent || bytes > 100) throw Error();
                return { kind, bytes, ttl };
            },
            readOwned(sub, id, ttl) {
                if (sub !== "A" || !stored || id !== "clip") throw Error();
                return { method: "GET", ttl };
            },
            removeOwned(sub, id) {
                if (sub !== "A" || id !== "clip") throw Error();
                stored = false;
                return { deleted: true };
            },
        },
    };
    const act = (s, k, x) => privateAction(s, k, x, services);
    await assert.rejects(
        act(owner, "backup-upload", { kind: "clip", bytes: 3 }),
    );
    await act(owner, "backup-consent", { enabled: true });
    await assert.rejects(
        act(owner, "backup-upload", { kind: "clip", bytes: 101 }),
    );
    assert.deepEqual(
        await act(owner, "backup-upload", { kind: "clip", bytes: 3, ttl: 999 }),
        { kind: "clip", bytes: 3, ttl: 60 },
    );
    await assert.rejects(
        act(other, "backup-restore", { id: "clip", subject: "A" }),
    );
    assert.deepEqual(await act(owner, "backup-restore", { id: "clip" }), {
        method: "GET",
        ttl: 60,
    });
    await act(owner, "backup-delete", { id: "clip" });
    await assert.rejects(act(owner, "backup-restore", { id: "clip" }));
});
test("staff queue changes use a trusted role and one redacted audited transition", async () => {
    const calls = [],
        svc = { cases: { transitionWithAudit: (q) => calls.push(q) } };
    const body = {
        id: "sample",
        state: "in_review",
        role: "moderator",
        diagnostics: "fixture only",
    };
    await assert.rejects(
        privateAction(
            { subject: "A", roles: ["support"] },
            "moderation-triage",
            body,
            svc,
        ),
    );
    assert.equal(calls.length, 0);
    await privateAction(
        { subject: "A", roles: ["support"] },
        "support-triage",
        body,
        svc,
    );
    assert.deepEqual(calls, [
        { actor: "A", role: "support", id: "sample", state: "in_review" },
    ]);
});
