// SPDX-License-Identifier: LicenseRef-QOR-OS-Proprietary
import { expect, test } from "@playwright/test";
test("desktop keyboard, real product image and release integrity record", async ({
    page,
}) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page.screenshot({
        path: test.info().outputPath("homepage-desktop.png"),
    });
    await page.keyboard.press("Tab");
    await expect(
        page.getByRole("link", { name: "Skip to content" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await expect(page.locator("figure img")).toBeVisible();
    expect(
        await page
            .locator("figure img")
            .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(600);
    await page.getByRole("link", { name: "Release status" }).click();
    await page.locator("main a[href='/releases/66df3f7']").first().click();
    await expect(page.locator(".digest")).toHaveText(
        "9251ca6d0799d987a30962faf32fb0278c9a03697210751cd377f7a2384fc575",
    );
    await expect(page.locator("main")).toContainText("3,601,670,144 bytes");
    await expect(page.locator("main")).toContainText(
        "No released version or published signature",
    );
    expect(await page.locator("a[download], a[href$='.iso']").count()).toBe(0);
    expect(errors).toEqual([]);
});
test("mobile menu, reduced motion, responsive layout and cold asset budget", async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    expect(
        await page
            .locator(".card")
            .first()
            .evaluate((el) => getComputedStyle(el).transitionDuration),
    ).toMatch(/^(0s|0\.0+1s)$/);
    await page.screenshot({
        path: test.info().outputPath("homepage-mobile.png"),
    });
    const sizes = await page.evaluate(() =>
        performance.getEntriesByType("resource").map((entry) => ({
            url: entry.name,
            bytes: (entry as PerformanceResourceTiming).encodedBodySize,
        })),
    );
    expect(
        sizes.every((r) => new URL(r.url).hostname === "127.0.0.1"),
    ).toBeTruthy();
    const total = sizes.reduce((n, r) => n + r.bytes, 0),
        scripts = sizes
            .filter((r) => r.url.includes(".js"))
            .reduce((n, r) => n + r.bytes, 0);
    console.log(
        "Mobile cold resource bytes",
        total,
        "JavaScript bytes",
        scripts,
    );
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThan(900 * 1024);
    expect(scripts).toBeLessThan(375 * 1024);
    await page.getByText("Menu", { exact: true }).click();
    await page
        .getByRole("navigation", { name: "All pages" })
        .getByRole("link", { name: "Search docs" })
        .click();
    await page.getByLabel("Search guides").fill("Intents.openApp");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(
        page.getByRole("heading", { name: "Preview API reference" }),
    ).toBeVisible();
    await page.getByLabel("Search guides").fill("nonexistentcatalogueentry");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(
        page.getByText("No matching guides.", { exact: false }),
    ).toBeVisible();
});
test("private pages stay unavailable and uncached, public pages have canonical URLs", async ({
    page,
    request,
}) => {
    const response = await page.goto("/account");
    expect(response?.headers()["cache-control"]).toMatch(/no-store/);
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator("main")).toContainText("Sign-in is unavailable");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        "https://qoros.info/account",
    );
    const a = await request.get("/developers"),
        b = await request.get("/developers");
    expect(a.status()).toBe(200);
    expect(a.headers()["content-security-policy"]).toContain("nonce-");
    expect(a.headers()["content-security-policy"]).not.toBe(
        b.headers()["content-security-policy"],
    );
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("https://qoros.info/developers");
    expect(sitemap).not.toContain("/account");
    await page.context().setOffline(true);
    await expect(
        page.getByRole("status").filter({ hasText: "You’re offline" }),
    ).toBeVisible();
    await page.context().setOffline(false);
});
