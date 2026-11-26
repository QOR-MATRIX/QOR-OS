// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// Test-only authority. All state, issuer and device keys are ephemeral.
import { DatabaseSync } from "node:sqlite";
import Stripe from "stripe";
import {
    createHash,
    generateKeyPairSync,
    randomBytes,
    randomUUID,
    sign,
    verify,
} from "node:crypto";
import { browserCookie } from "../../server/account.mjs";
const digest = (text) => createHash("sha256").update(text).digest("hex");
const opaque = () => randomBytes(32).toString("base64url");
export function shopFixture() {
    const db = new DatabaseSync(":memory:");
    db.exec(`CREATE TABLE orders (id TEXT PRIMARY KEY, owner TEXT NOT NULL, state TEXT NOT NULL);
    CREATE TABLE events (id TEXT PRIMARY KEY);
    CREATE TABLE codes (code TEXT PRIMARY KEY, owner TEXT);
    CREATE TABLE devices (id TEXT PRIMARY KEY, owner TEXT NOT NULL, state TEXT NOT NULL, generation INTEGER NOT NULL);
    CREATE TABLE challenges (id TEXT PRIMARY KEY, owner TEXT NOT NULL, deadline INTEGER NOT NULL);`);
    const run = (sql, ...args) => db.prepare(sql).run(...args),
        rows = (sql, ...args) => db.prepare(sql).all(...args);
    function transaction(fn) {
        db.exec("BEGIN IMMEDIATE");
        try {
            const result = fn();
            db.exec("COMMIT");
            return result;
        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }
    }
    const owns = (owner) =>
        Boolean(
            rows(
                "SELECT 1 FROM orders WHERE owner=? AND state='paid' UNION ALL SELECT 1 FROM codes WHERE owner=?",
                owner,
                owner,
            ).length,
        );
    const origin = "https://qoros.test",
        tickets = new Map(),
        provider = new Map(),
        signing = generateKeyPairSync("ed25519"),
        hookKey = opaque();
    let instant = 1_800_000_000_000;
    const sessions = {
        current: (t) => tickets.get(t),
        revoke: (t) => tickets.delete(t),
        revokeAll(owner) {
            for (const [t, s] of tickets)
                if (s.subject === owner) tickets.delete(t);
        },
    };
    function signIn(owner) {
        if (!["fixture-a", "fixture-b"].includes(owner))
            throw Error("Unknown synthetic identity");
        const t = opaque(),
            csrf = opaque();
        tickets.set(t, {
            subject: owner,
            csrf,
            confirmedAt: instant,
            expires: instant + 3600_000,
        });
        return { cookie: browserCookie(t, 3600).split(";")[0], csrf };
    }
    function dashboard(owner) {
        return {
            owned: owns(owner),
            receipts: rows(
                "SELECT id,state FROM orders WHERE owner=? ORDER BY rowid",
                owner,
            ),
            devices: rows(
                "SELECT id,state FROM devices WHERE owner=? ORDER BY rowid",
                owner,
            ),
        };
    }
    const licensing = {
        dashboard,
        checkout(owner) {
            if (owns(owner)) return { state: "already_owned" };
            const pending = rows(
                "SELECT id FROM orders WHERE owner=? AND state='pending'",
                owner,
            )[0];
            const id = pending?.id ?? randomUUID();
            if (!pending) {
                run("INSERT INTO orders VALUES(?,?,'pending')", id, owner);
                provider.set(id, {
                    id,
                    owner,
                    state: "pending",
                    charge: "charge-" + id,
                    product: "ultimate-fixture",
                    currency: "usd",
                    amount: 123,
                    mode: "payment",
                });
            }
            return {
                state: "pending",
                id,
                url: "https://checkout.stripe.test/c/" + id,
            };
        },
        redeem(owner, code) {
            return transaction(() => {
                if (
                    typeof code !== "string" ||
                    run(
                        "UPDATE codes SET owner=? WHERE code=? AND owner IS NULL",
                        owner,
                        digest(code),
                    ).changes !== 1
                )
                    throw Error("Unusable code");
                return { owned: owns(owner) };
            });
        },
        authorize(owner, proof) {
            return transaction(() => {
                if (!owns(owner) || !proof) throw Error("No ownership");
                const challenge = rows(
                    "SELECT owner,deadline FROM challenges WHERE id=?",
                    proof.nonce,
                )[0];
                if (
                    !challenge ||
                    challenge.owner !== owner ||
                    challenge.deadline <= instant ||
                    !verify(
                        null,
                        Buffer.from(proof.nonce),
                        proof.publicKey,
                        Buffer.from(proof.signature, "base64"),
                    )
                )
                    throw Error("Unverified device");
                const id = digest(proof.publicKey),
                    prior = rows("SELECT * FROM devices WHERE id=?", id)[0];
                if (prior && prior.owner !== owner)
                    throw Error("Different owner");
                if (
                    prior?.state !== "authorized" &&
                    rows(
                        "SELECT id FROM devices WHERE owner=? AND state='authorized'",
                        owner,
                    ).length >= 5
                )
                    throw Error("Choose a device to remove");
                run("DELETE FROM challenges WHERE id=?", proof.nonce);
                const generation =
                    prior?.state === "authorized"
                        ? prior.generation
                        : (prior?.generation ?? 0) + 1;
                run(
                    "INSERT INTO devices VALUES(?,?,'authorized',?) ON CONFLICT(id) DO UPDATE SET state='authorized',generation=excluded.generation",
                    id,
                    owner,
                    generation,
                );
                const grant = JSON.stringify({
                    v: 1,
                    device: id,
                    scope: "ultimate",
                    generation,
                });
                return {
                    id,
                    grant,
                    signature: sign(
                        null,
                        Buffer.from(grant),
                        signing.privateKey,
                    ).toString("base64"),
                };
            });
        },
        remove(owner, device) {
            if (
                run(
                    "UPDATE devices SET state='revocation_pending' WHERE owner=? AND id=? AND state='authorized'",
                    owner,
                    device,
                ).changes !== 1
            )
                throw Error("Unavailable device");
            return { state: "revocation_pending" };
        },
    };
    function notify(raw, header) {
        const envelope = Stripe.webhooks.constructEvent(
            raw,
            header,
            hookKey,
            300,
            undefined,
            instant,
        );
        if (
            envelope.livemode !== false ||
            ![
                "checkout.session.completed",
                "checkout.session.async_payment_succeeded",
                "checkout.session.async_payment_failed",
                "charge.refunded",
            ].includes(envelope.type)
        )
            throw Error("Unexpected fixture event");
        const event = envelope.id,
            resource = envelope.data.object.id;
        const latest =
            envelope.type === "charge.refunded"
                ? [...provider.values()].find((s) => s.charge === resource)
                : provider.get(resource);
        const id = latest?.id;
        return transaction(() => {
            if (
                !latest ||
                latest.product !== "ultimate-fixture" ||
                latest.amount !== 123 ||
                latest.currency !== "usd" ||
                latest.mode !== "payment" ||
                !["pending", "failed", "paid", "refunded"].includes(
                    latest.state,
                ) ||
                rows("SELECT owner FROM orders WHERE id=?", id)[0]?.owner !==
                    latest.owner
            )
                throw Error("Mismatched order");
            if (
                run("INSERT OR IGNORE INTO events VALUES(?)", event).changes ===
                0
            )
                return "duplicate";
            run("UPDATE orders SET state=? WHERE id=?", latest.state, id);
            if (!owns(latest.owner))
                run(
                    "UPDATE devices SET state='revocation_pending' WHERE owner=? AND state='authorized'",
                    latest.owner,
                );
            return "accepted";
        });
    }
    return {
        services: { origin, now: () => instant, licensing, sessions },
        signIn,
        provider,
        notify,
        advance: (ms) => {
            instant += ms;
        },
        seedCode() {
            const code = opaque();
            run("INSERT INTO codes VALUES(?,NULL)", digest(code));
            return code;
        },
        hook(id, event = randomUUID()) {
            const s = provider.get(id),
                type =
                    {
                        refunded: "charge.refunded",
                        failed: "checkout.session.async_payment_failed",
                        paid: "checkout.session.async_payment_succeeded",
                    }[s?.state] ?? "checkout.session.completed";
            const raw = JSON.stringify({
                id: event,
                object: "event",
                type,
                livemode: false,
                data: {
                    object: { id: type === "charge.refunded" ? s.charge : id },
                },
            });
            return [
                raw,
                Stripe.webhooks.generateTestHeaderString({
                    payload: raw,
                    secret: hookKey,
                    timestamp: Math.floor(instant / 1000),
                }),
            ];
        },
        device() {
            let revokedThrough = 0;
            const key = generateKeyPairSync("ed25519"),
                publicKey = key.publicKey.export({
                    type: "spki",
                    format: "pem",
                });
            return {
                proof(owner) {
                    const nonce = opaque();
                    run(
                        "INSERT INTO challenges VALUES(?,?,?)",
                        nonce,
                        owner,
                        instant + 60000,
                    );
                    return {
                        nonce,
                        publicKey,
                        signature: sign(
                            null,
                            Buffer.from(nonce),
                            key.privateKey,
                        ).toString("base64"),
                    };
                },
                offline(grant) {
                    return Boolean(
                        grant &&
                        verify(
                            null,
                            Buffer.from(grant.grant),
                            signing.publicKey,
                            Buffer.from(grant.signature, "base64"),
                        ) &&
                        JSON.parse(grant.grant).device === digest(publicKey) &&
                        JSON.parse(grant.grant).generation > revokedThrough,
                    );
                },
                sync(owner) {
                    const keyId = digest(publicKey);
                    const prior = rows(
                        "SELECT generation,state FROM devices WHERE id=? AND owner=?",
                        keyId,
                        owner,
                    )[0];
                    if (prior && prior.state !== "authorized")
                        revokedThrough = Math.max(
                            revokedThrough,
                            prior.generation,
                        );
                    run(
                        "UPDATE devices SET state='revoked' WHERE owner=? AND id=? AND state='revocation_pending'",
                        owner,
                        keyId,
                    );
                    return (
                        owns(owner) &&
                        rows(
                            "SELECT id FROM devices WHERE owner=? AND id=? AND state='authorized'",
                            owner,
                            keyId,
                        ).length === 1
                    );
                },
            };
        },
        close: () => db.close(),
    };
}
