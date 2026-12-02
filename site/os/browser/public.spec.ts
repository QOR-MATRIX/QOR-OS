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
    await page.getByRole("button", { name: "See the archived desktop capture" }).click();
    await expect(page.locator(".prism-archive img")).toBeVisible();
    expect(
        await page
            .locator(".prism-archive img")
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
    await expect(page.getByRole("tab", {name:"Sample files"})).toBeInViewport();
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
test("Prism Shelf switches apps by keyboard and opens sample content", async ({ page }) => {
    await page.goto("/");
    const preview = page.locator("#prism-preview");
    const tabs = preview.getByRole("tablist");
    await preview.getByRole("button", { name: "See the archived desktop capture" }).focus();
    await page.keyboard.press("Tab");
    await expect(tabs.getByRole("tab", { name: "Try Prism" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    const filesTab = tabs.getByRole("tab", { name: "Sample files" });
    await expect(filesTab).toBeFocused();
    await expect(filesTab).toHaveAttribute("aria-selected", "true");

    const filesPanel = preview.getByRole("tabpanel", { name: "Sample files" });
    const file = filesPanel.getByRole("button", { name: "Welcome to Prism.txt" });
    const contents = filesPanel.getByText("Welcome to Prism.", { exact: true });
    await page.keyboard.press("Shift+Tab");
    await expect(file).toBeFocused();
    await expect(file).toHaveAttribute("aria-expanded", "false");
    await expect(contents).toBeHidden();
    await page.keyboard.press("Enter");
    await expect(file).toHaveAttribute("aria-expanded", "true");
    await expect(contents).toBeVisible();
    await tabs.getByRole("tab", { name: "Appearance" }).click();
    await preview.getByRole("button", { name: "Glacier" }).click();
    await expect(preview).toHaveAttribute("data-theme", "glacier");
    await preview.getByRole("button", { name: "Pause motion" }).click();
    await expect(preview.locator(".prism-wall")).toHaveCSS("animation-play-state", "paused");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(preview.locator(".prism-wall")).toHaveCSS("animation-name", "none");
    await expect(preview.getByRole("link", { name: "Downloads" })).toHaveAttribute("href", "/download");
});

test("Aurora stops when out of view or paused and keeps its disclosure", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const desk = page.locator("#prism-preview");
    await expect(desk).toHaveAttribute("data-ambient", "running");
    await desk.getByRole("button", { name: "Pause motion" }).focus();
    await expect(desk).toHaveAttribute("data-light-x", "end");
    await desk.getByRole("tab", { name: "Appearance" }).click();
    await expect(desk.getByText("Not a VM or installer")).toBeVisible();
    await page.locator("footer").scrollIntoViewIfNeeded();
    await expect(desk).not.toHaveAttribute("data-ambient", "running");
    await desk.scrollIntoViewIfNeeded();
    await expect(desk).toHaveAttribute("data-ambient", "running");
    await desk.getByRole("button", { name: "Pause motion" }).click();
    await expect(desk).not.toHaveAttribute("data-ambient", "running");
    await expect(desk.locator(".prism-wall")).toHaveCSS("animation-play-state", "paused");
});

test("narrow evidence table and Shelf menu remain keyboard reachable", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/compatibility");
    const table = page.getByRole("region", { name: "Evidence table" });
    await table.focus();
    await expect(table).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const menu = page.locator("details.menu");
    const toggle = menu.locator("summary");
    const links = menu.getByRole("navigation", { name: "All pages" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(links).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(links.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveJSProperty("open", false);
    await expect(links).toBeHidden();
    await expect(toggle).toBeFocused();
});
