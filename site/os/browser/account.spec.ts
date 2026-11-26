// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { expect, test } from "@playwright/test";
import { shopFixture } from "../tests/fixtures/purchases.mjs";
import { accountRequest } from "../server/account.mjs";
async function connectFixture(
    page: import("@playwright/test").Page,
    shop: ReturnType<typeof shopFixture>,
    cookie: string,
) {
    await page.route("**/api/account", async (route) => {
        const req = route.request();
        const res = await accountRequest(
            new Request(shop.services.origin + "/api/account", {
                method: req.method(),
                headers: {
                    ...req.headers(),
                    origin: shop.services.origin,
                    cookie,
                },
                body: req.postData(),
            }),
            shop.services,
        );
        await route.fulfill({
            status: res.status,
            headers: Object.fromEntries(res.headers),
            body: await res.text(),
        });
    });
}

test("browser renders a synthetic owner's receipts and removes only their selected PC, then signs out", async ({
    page,
}) => {
    const shop = shopFixture();
    try {
        const a = shop.signIn("fixture-a");
        const { id } = shop.services.licensing.checkout("fixture-a");
        if (typeof id !== "string")
            throw Error("Missing synthetic checkout ID");
        const order = shop.provider.get(id);
        if (!order) throw Error("Missing synthetic provider order");
        order.state = "paid";
        shop.notify(...(shop.hook(id) as [string, string]));
        shop.services.licensing.authorize(
            "fixture-a",
            shop.device().proof("fixture-a"),
        );
        await connectFixture(page, shop, a.cookie);
        await page.goto("/account");
        await expect(page.getByText(id, { exact: false })).toBeVisible();
        await page.getByRole("button", { name: "Remove this PC" }).click();
        await expect(page.getByText(/ · revocation_pending/)).toBeVisible();
        await page
            .getByRole("button", { name: "Sign out", exact: true })
            .click();
        await expect(page.getByText(id, { exact: false })).toHaveCount(0);
        await expect(page.getByText("You are signed out.")).toBeVisible();
    } finally {
        shop.close();
    }
});

test("selected code file remains pending offline, clears on Finish later, and redeems once online", async ({
    page,
}) => {
    const shop = shopFixture();
    try {
        const a = shop.signIn("fixture-a"),
            code = shop.seedCode();
        await connectFixture(page, shop, a.cookie);
        await page.goto("/account");
        await page.getByText("Restore Ultimate or redeem a code").click();
        const file = page.getByLabel("Import a code file");
        await file.setInputFiles({
            name: "synthetic.txt",
            mimeType: "text/plain",
            buffer: Buffer.from(code),
        });
        await expect(page.getByText("Code pending in this tab.")).toBeVisible();
        await page.context().setOffline(true);
        await page.getByRole("button", { name: "Activate now" }).click();
        await expect(
            page.getByText("Offline. Code pending in this tab."),
        ).toBeVisible();
        expect(shop.services.licensing.dashboard("fixture-a").owned).toBe(
            false,
        );
        await page.getByRole("button", { name: "Finish later" }).click();
        await expect(page.getByLabel("Activation code")).toHaveValue("");
        await page.context().setOffline(false);
        await page.getByLabel("Activation code").fill(code);
        await page.getByRole("button", { name: "Activate now" }).click();
        await expect(
            page.getByText("Ultimate is owned.", { exact: false }),
        ).toBeVisible();
        expect(shop.services.licensing.dashboard("fixture-b").owned).toBe(
            false,
        );
    } finally {
        shop.close();
    }
});

test("browser Social gates sending on welcome and clears private messages and its socket on logout", async ({
    page,
}) => {
    const shop = shopFixture();
    let closed = false;
    const methods: string[] = [];
    try {
        Object.assign(shop.services, { socialAvailable: true });
        const a = shop.signIn("fixture-a");
        await connectFixture(page, shop, a.cookie);
        const rooms = [
            { id: "room-a", name: "Workshop", last_seq: 4, unread: 1 },
        ];
        await page.routeWebSocket("**/api/social/socket", (ws) => {
            ws.onClose(() => {
                closed = true;
            });
            ws.onMessage((raw) => {
                const req = JSON.parse(String(raw));
                methods.push(req.method);
                if (req.method === "messages.history")
                    ws.send(
                        JSON.stringify({
                            type: "res",
                            id: req.id,
                            result: {
                                messages: [
                                    {
                                        id: "m",
                                        author: "fixture-b",
                                        room: "room-a",
                                        body: "Local conversation",
                                    },
                                ],
                            },
                        }),
                    );
                else if (req.method === "rooms.list")
                    ws.send(
                        JSON.stringify({
                            type: "res",
                            id: req.id,
                            result: { rooms },
                        }),
                    );
                else
                    ws.send(
                        JSON.stringify({ type: "res", id: req.id, result: {} }),
                    );
            });
            ws.send(JSON.stringify({ type: "welcome", version: 1, rooms }));
        });
        await page.goto("/account");
        await page
            .getByRole("button", { name: "Connect or reconnect" })
            .click();
        await page
            .getByRole("combobox", { name: "Room" })
            .selectOption("room-a");
        await expect(
            page.getByText("Local conversation", { exact: false }),
        ).toBeVisible();
        await page
            .getByLabel("Message", { exact: true })
            .fill("A synthetic reply");
        await page.getByRole("button", { name: "Send", exact: true }).click();
        await page.getByRole("button", { name: "Mark read" }).click();
        await expect.poll(() => methods.includes("messages.read")).toBe(true);
        expect(methods).toContain("messages.send");
        await page
            .getByRole("button", { name: "Sign out", exact: true })
            .click();
        await expect(
            page.getByText("Local conversation", { exact: false }),
        ).toHaveCount(0);
        await expect.poll(() => closed).toBe(true);
    } finally {
        shop.close();
    }
});
