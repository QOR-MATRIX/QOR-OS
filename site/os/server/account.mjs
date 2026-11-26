// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// Server-only boundary. The host supplies an already verified, revocable session
// and private service clients. No client-provided subject or provider token is accepted.
import { privateAction } from "./private-data.mjs";
export const sessionCookie = "__Host-qor_session";
export function browserCookie(ticket, seconds) {
    if (
        !/^[A-Za-z0-9_-]{32,128}$/.test(ticket) ||
        !Number.isSafeInteger(seconds) ||
        seconds <= 0
    )
        throw new Error("Invalid session");
    return `${sessionCookie}=${ticket}; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=${seconds}`;
}
const freshActions = new Set([
    "authorize",
    "remove",
    "redeem",
    "revoke-sessions",
    "backup-consent",
    "backup-delete",
    "backup-restore",
    "support-triage",
    "moderation-triage",
]);
function json(status, value, headers = {}) {
    return Response.json(value, {
        status,
        headers: {
            "Cache-Control": "private, no-store",
            "X-Robots-Tag": "noindex, nofollow",
            ...headers,
        },
    });
}
async function readAction(request) {
    const reader = request.body?.getReader();
    if (!reader) throw Error("Missing action");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0,
        text = "";
    try {
        for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > 8192) {
                await reader.cancel();
                throw Error("Oversized action");
            }
            text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode());
    } finally {
        reader.releaseLock();
    }
}
export async function accountRequest(request, services) {
    if (!services) return json(503, { state: "unavailable" });
    const url = new URL(request.url);
    if (url.origin !== services.origin) return json(403, { state: "refused" });
    const tickets = (request.headers.get("cookie") || "")
        .split(";")
        .map((p) => p.trim())
        .filter((p) => p.startsWith(sessionCookie + "="));
    const ticket =
        tickets.length === 1 ? tickets[0].slice(sessionCookie.length + 1) : "";
    let session =
        /^[A-Za-z0-9_-]{32,128}$/.test(ticket) &&
        (await services.sessions.current(ticket));
    let now = services.now();
    if (
        !session ||
        !session.subject ||
        !Number.isFinite(session.expires) ||
        session.expires <= now
    )
        return json(401, { state: "signed_out" });
    if (request.method === "GET")
        return json(200, {
            ...(await services.licensing.dashboard(session.subject)),
            csrf: session.csrf,
            socialAvailable: services.socialAvailable === true,
            queues:
                services.cases &&
                Array.isArray(session.roles) &&
                session.roles.some((r) => r === "support" || r === "moderator")
                    ? await services.cases.listAssigned(
                          session.subject,
                          session.roles.filter(
                              (r) => r === "support" || r === "moderator",
                          ),
                      )
                    : [],
            cloud: services.cloud
                ? await services.cloud.summary(session.subject)
                : null,
        });
    if (request.method !== "POST")
        return json(405, { state: "refused" }, { Allow: "GET, POST" });
    if (
        request.headers.get("origin") !== services.origin ||
        !session.csrf ||
        request.headers.get("x-qor-csrf") !== session.csrf
    )
        return json(403, { state: "refused" });
    if (!request.headers.get("content-type")?.startsWith("application/json"))
        return json(415, { state: "refused" });
    let body;
    try {
        body = await readAction(request);
    } catch {
        return json(400, { state: "refused" });
    }
    if (!body || typeof body !== "object" || Array.isArray(body))
        return json(400, { state: "refused" });
    const current = await services.sessions.current(ticket);
    now = services.now();
    if (
        !current ||
        current.subject !== session.subject ||
        !Number.isFinite(current.expires) ||
        current.expires <= now ||
        current.csrf !== session.csrf
    )
        return json(401, { state: "signed_out" });
    session = current;
    if (
        freshActions.has(body.action) &&
        !(
            Number.isFinite(session.confirmedAt) &&
            session.confirmedAt <= now &&
            now - session.confirmedAt < 300_000
        )
    )
        return json(403, { state: "confirmation_required" });
    if (body.action === "logout" || body.action === "revoke-sessions") {
        if (body.action === "logout") await services.sessions.revoke(ticket);
        else await services.sessions.revokeAll(session.subject);
        return json(
            200,
            { state: "signed_out" },
            {
                "Set-Cookie": `${sessionCookie}=; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
            },
        );
    }
    try {
        switch (body.action) {
            case "checkout":
                return json(
                    200,
                    await services.licensing.checkout(session.subject),
                );
            case "redeem":
                return json(
                    200,
                    await services.licensing.redeem(session.subject, body.code),
                );
            case "authorize":
                return json(
                    200,
                    await services.licensing.authorize(
                        session.subject,
                        body.deviceProof,
                    ),
                );
            case "remove":
                return json(
                    200,
                    await services.licensing.remove(
                        session.subject,
                        body.device,
                    ),
                );
            case "backup-consent":
            case "backup-upload":
            case "backup-restore":
            case "backup-delete":
            case "support-triage":
            case "moderation-triage":
                return json(
                    200,
                    await privateAction(session, body.action, body, services),
                );
            default:
                return json(400, { state: "unknown_action" });
        }
    } catch {
        return json(409, { state: "request_declined" });
    }
}
