// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { accountRequest, browserCookie } from "../server/account.mjs";
import { shopFixture } from "./fixtures/purchases.mjs";
let shop, a, b;
beforeEach(() => {
    shop = shopFixture();
    a = shop.signIn("fixture-a");
    b = shop.signIn("fixture-b");
});
afterEach(() => shop.close());
async function call(who, body, headers = {}) {
    const base = shop.services.origin;
    const req = new Request(base + "/api/account", {
        method: body ? "POST" : "GET",
        headers: {
            "content-type": "application/json",
            origin: base,
            cookie: who.cookie,
            "x-qor-csrf": who.csrf,
            ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const res = await accountRequest(req, shop.services);
    return [res.status, await res.json(), res.headers];
}
async function purchase() {
    const [, order] = await call(a, { action: "checkout" });
    shop.provider.get(order.id).state = "paid";
    shop.notify(...shop.hook(order.id));
    return order;
}
test("synthetic sign-in, hosted checkout fixture, verified fulfillment, receipt and restore", async () => {
    assert.match(
        browserCookie("a".repeat(36), 99),
        /Secure; HttpOnly; SameSite=Lax/,
    );
    const [, order] = await call(a, { action: "checkout" });
    assert.equal(new URL(order.url).hostname, "checkout.stripe.test");
    assert.deepEqual((await call(a, { action: "checkout" }))[1], order);
    assert.equal((await call(a))[1].owned, false);
    assert.equal((await call(a, { action: "success", paid: true }))[0], 400);
    const event = shop.hook(order.id);
    assert.throws(() => shop.notify(event[0] + " ", event[1]));
    shop.provider.get(order.id).state = "paid";
    assert.equal(shop.notify(...event), "accepted");
    assert.equal(shop.notify(...event), "duplicate");
    assert.deepEqual((await call(a))[1].receipts, [
        { id: order.id, state: "paid" },
    ]);
    assert.deepEqual((await call(b))[1].receipts, []);
    assert.equal(
        (await call(a, { action: "checkout" }))[1].state,
        "already_owned",
    );
    const pc = shop.device(),
        issued = (
            await call(a, {
                action: "authorize",
                deviceProof: pc.proof("fixture-a"),
            })
        )[1];
    assert.ok(pc.offline(issued));
    assert.equal(shop.device().offline(issued), false);
    const restored = (
        await call(a, {
            action: "authorize",
            deviceProof: pc.proof("fixture-a"),
        })
    )[1];
    assert.equal(restored.id, issued.id);
    assert.equal((await call(a))[1].devices.length, 1);
});
test("provider failure, retry, refund and delayed notifications use authoritative state", async () => {
    const [, order] = await call(a, { action: "checkout" });
    shop.provider.get(order.id).state = "failed";
    shop.notify(...shop.hook(order.id));
    const next = await purchase();
    assert.notEqual(next.id, order.id);
    const delayed = shop.hook(next.id);
    shop.provider.get(next.id).state = "refunded";
    shop.notify(...shop.hook(next.id));
    shop.notify(...delayed);
    assert.equal((await call(a))[1].owned, false);
    assert.equal(
        (
            await call(a, {
                action: "authorize",
                deviceProof: shop.device().proof("fixture-a"),
            })
        )[0],
        409,
    );
});
test("atomic five slots, owner-selected removal, offline continuity and revocation acknowledgment", async () => {
    await purchase();
    const pcs = Array.from({ length: 6 }, () => shop.device());
    const authorized = await Promise.all(
        pcs.map((p) =>
            call(a, { action: "authorize", deviceProof: p.proof("fixture-a") }),
        ),
    );
    assert.deepEqual(
        authorized.map((r) => r[0]),
        [200, 200, 200, 200, 200, 409],
    );
    const grant = authorized[2][1];
    assert.equal(
        (await call(b, { action: "remove", device: grant.id }))[0],
        409,
    );
    assert.equal(
        (await call(a, { action: "remove", device: grant.id }))[1].state,
        "revocation_pending",
    );
    assert.equal(pcs[2].offline(grant), true);
    assert.equal(pcs[2].sync("fixture-a"), false);
    assert.equal(pcs[2].offline(grant), false);
    assert.equal(
        (
            await call(a, {
                action: "authorize",
                deviceProof: pcs[5].proof("fixture-a"),
            })
        )[0],
        200,
    );
    assert.equal(
        (await call(a))[1].devices.filter((d) => d.state === "authorized")
            .length,
        5,
    );
});
test("mismatched checkout currency cannot fulfill a pending order", async () => {
    const [, order] = await call(a, { action: "checkout" });
    const snapshot = shop.provider.get(order.id);
    snapshot.state = "paid";
    snapshot.currency = "invalid";
    assert.throws(() => shop.notify(...shop.hook(order.id)));
    assert.equal((await call(a))[1].owned, false);
});
test("unused code is consumed once online and session subject owns it", async () => {
    const code = shop.seedCode();
    assert.equal((await call(a))[1].owned, false);
    const got = await Promise.all([
        call(a, { action: "redeem", code, owner: "fixture-b" }),
        call(b, { action: "redeem", code }),
    ]);
    assert.deepEqual(
        got.map((r) => r[0]),
        [200, 409],
    );
    assert.equal((await call(b))[1].owned, false);
});
test("revocable cookie, fresh confirmation, CSRF, expiry and account boundaries", async () => {
    assert.equal(
        (
            await call(
                a,
                { action: "checkout" },
                { origin: "https://other.test" },
            )
        )[0],
        403,
    );
    assert.equal(
        (await call(a, { action: "checkout" }, { "x-qor-csrf": b.csrf }))[0],
        403,
    );
    assert.equal(
        (await call(a, undefined, { cookie: a.cookie + "; " + b.cookie }))[0],
        401,
    );
    assert.equal((await call(a, { action: "logout" }))[0], 200);
    assert.equal((await call(a))[0], 401);
    assert.equal((await call(b))[0], 200);
    a = shop.signIn("fixture-a");
    const a2 = shop.signIn("fixture-a");
    assert.equal((await call(a, { action: "revoke-sessions" }))[0], 200);
    assert.equal((await call(a2))[0], 401);
    shop.advance(310000);
    assert.equal(
        (await call(b, { action: "redeem", code: shop.seedCode() }))[0],
        403,
    );
    shop.advance(3600_000);
    assert.equal((await call(b))[0], 401);
});
test("device challenges are owner-bound and single-use; stale or forged proofs cannot authorize", async () => {
    await purchase();
    const pc = shop.device();
    const proof = pc.proof("fixture-a");
    assert.equal(
        (
            await call(a, {
                action: "authorize",
                deviceProof: { ...proof, signature: "wrong" },
            })
        )[0],
        409,
    );
    assert.equal(
        (await call(a, { action: "authorize", deviceProof: proof }))[0],
        200,
    );
    assert.equal(
        (await call(a, { action: "authorize", deviceProof: proof }))[0],
        409,
    );
    assert.equal(
        (
            await call(a, {
                action: "authorize",
                deviceProof: pc.proof("fixture-b"),
            })
        )[0],
        409,
    );
    const old = pc.proof("fixture-a");
    shop.advance(61000);
    assert.equal(
        (await call(a, { action: "authorize", deviceProof: old }))[0],
        409,
    );
});
test("production adapter has no credential or checkout route without trusted clients", async () => {
    const r = await accountRequest(
        new Request("https://qoros.test/api/account"),
        null,
    );
    assert.equal(r.status, 503);
    assert.match(r.headers.get("cache-control"), /no-store/);
});
