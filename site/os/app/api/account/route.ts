// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { accountRequest } from "@/server/account.mjs";
export const dynamic = "force-dynamic";
// Production clients await domain control and service approval. No fixture is imported.
export function GET(request: Request) {
    return accountRequest(request, null);
}
export function POST(request: Request) {
    return accountRequest(request, null);
}
