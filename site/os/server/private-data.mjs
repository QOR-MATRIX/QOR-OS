// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
// The storage owner must check membership, opt-in and quota atomically when reserving
// bytes and again on completion. Its links name a single private object and operation.
export async function privateAction(session, action, input, services) {
    const owner = session.subject,
        cloud = services.cloud;
    switch (action) {
        case "backup-consent":
            if (!cloud || typeof input.enabled !== "boolean")
                throw Error("Unavailable");
            return cloud.consent(owner, input.enabled);
        case "backup-upload": {
            if (
                !cloud ||
                !["file", "clip"].includes(input.kind) ||
                !Number.isSafeInteger(input.bytes) ||
                input.bytes < 1
            )
                throw Error("Invalid input");
            return cloud.reserve(owner, input.kind, input.bytes, 60);
        }
        case "backup-restore":
        case "backup-delete":
            if (!cloud || typeof input.id !== "string")
                throw Error("Unknown backup");
            return action === "backup-delete"
                ? cloud.removeOwned(owner, input.id)
                : cloud.readOwned(owner, input.id, 60);
        case "support-triage":
        case "moderation-triage": {
            const role = action === "support-triage" ? "support" : "moderator";
            if (
                !services.cases ||
                !session.roles?.includes(role) ||
                typeof input.id !== "string" ||
                !["open", "in_review", "closed"].includes(input.state)
            )
                throw Error("Refused");
            // The case owner checks the queue and persists transition and redacted audit together.
            return services.cases.transitionWithAudit({
                actor: owner,
                role,
                id: input.id,
                state: input.state,
            });
        }
        default:
            throw Error("Unknown action");
    }
}
