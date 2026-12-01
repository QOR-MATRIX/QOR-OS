# QOROS.info

The QOR OS website is a separate Next.js App Router application. Its public hostname is `qoros.info`. The ecosystem homepage in the parent directory keeps its own outputs, ownership and deployment. [Domain decision](../../docs/decisions/QOR-0029-qoros-info-os-website.md)

## Local development and review

Use Node 24 in this directory. The lockfile pins Next, React, TypeScript, Tailwind and the Markdown parser. No service configuration is needed for public pages. The preview binds to loopback.

```sh
npm ci --ignore-scripts
npm run dev
```

For a production-mode review, run these commands in order. The build prepares reviewed public assets and route types. The browser suite starts and stops its own loopback web server. Use a matching installed Playwright Chromium or an approved CI image.

```sh
npm test
npm run build
npm run typecheck
npm run lint
npm run browser
npm audit --audit-level=low
```

Edit English PC Alpha guides in [content/en/alpha](content/en/alpha). A new locale or version needs its own reviewed sources, language metadata and links. Documentation search includes the body of each guide. Editorial release pages identify the revision and available evidence. Installers and updaters require a separately signed artifact manifest, authenticated release key and payload digest before use.

The homepage uses the repository's [Prism simulator capture](../../docs/images/desktop.webp) and [original QOR mark](../../kit/branding/qor-mark.png). The asset preparation script has a fixed input list and copies Barlow and IBM Plex Mono with their [font notices](../licenses). It does not scan development receipts. The mobile cold-load budgets at 390 CSS pixels are 900 KiB of encoded subresources and 375 KiB of JavaScript. These measure local transfers. Field rendering speed and assistive-technology testing require their own evidence.

[Web checks](../../.github/workflows/os-web.yml) run independently of Qt and image jobs. The [manual release workflow](../../.github/workflows/os-web-release.yml) repeats the checks, archives the Next production output, public media, version-matched Markdown and dependency lock, and writes the archive digest. The candidate needs Node 24 and matching production dependencies. Keep it private until an independent clean-host startup, domain checks and publication review pass. Roll back by selecting the previous tested immutable web candidate. A website candidate carries no OS image or update authority.

## Service ownership

| Owner | Contract and gate |
| --- | --- |
| Public web and artifact storage | Serve docs, release notes and approved public downloads without a session. Put versioned artifacts and signatures in read-only public object storage behind the CDN. Use a separate origin and access policy for private backups. Never list a private build receipt as a downloadable release. |
| QOR Auth and the web backend | The Rust/Axum service owns authentication. The confidential client exchanges authorization server-side. Bind a verified issuer and expected client to the stable UUID from OAuth userinfo. Mutable handles are display data. Validate state, nonce and the approved callback. Use a revocable opaque Secure, HttpOnly, SameSite cookie and check expiry, CSRF, origin, fresh confirmation and authorization per request. Recovery and account-factor changes belong to QOR Auth. Tokens stay server-side. The public preview has no configured client. |
| Licensing service | Own orders, receipts, one-use codes, payment reconciliation, five-device allocation, device removal and revocation in PostgreSQL transactions. Use an outbox for auditable fulfillment and delivery retries. Use Redis for short-lived session and replay data. Verify Stripe's signature over raw bytes, retrieve authoritative payment/refund, bind mode, price, currency and amount to the stored order, and deduplicate by event and order. Stripe hosts checkout. A return URL may display status only. The private fixture uses Stripe's real SDK signature verifier, synthetic provider snapshots and an in-memory SQLite transaction. It never contacts Stripe. |
| Device and System Updates | A device proves possession of its private key locally. The licensing authority signs device-bound entitlements. Release signing and the package verifier have separate trust roots. A recognized reinstall reuses a slot. Owner-selected removal revokes online and shows pending acknowledgment while offline. Honor the last valid grant during an outage. A confirmed revocation withdraws official Ultimate features. Standard, user files and captures remain available. See [system delivery and VM gates](../../image/README.md#pc-alpha-installer-and-system-updates-acceptance). |
| Social | Use the existing Rust/Axum service and its membership checks for direct messages, private rooms, history, unread counts, blocking and reports. A dedicated long-lived same-origin WebSocket relay must validate browser origin and revocable session, perform the upstream hello with a server-held token, limit frame sizes and retire the socket on logout, expiry or profile switch. Only the real version-1 welcome opens the client. The browser keeps messages in memory. The relay, upstream Launcher subscription and live delivery await independent acceptance. See [Prism services](../../docs/SERVICES.md). |
| Cloud and Sync | The private storage owner supplies per-user quota, device status, last sync and backup history. Version settings/layouts by device and resolve concurrent edits before enabling sync. Reserve scoped uploads only after affirmative file or clip consent. Recheck membership, size, quota and consent at object commit. Limit grants to one object, one method and 60 seconds. Restore via a new local copy by default. Cloud deletion removes only the selected user's remote copy. Implement expiry, deletion, restore and lost-device drills before enabling this service. |
| Community and support | DiscourseConnect must verify signed server-to-server requests, one-time nonce and approved return origin. Derive roles from the service. Support triage and moderation have separate permissions and a transactional, redacted audit trail. Provide a private case route, publish a status incident with time and affected functions, post recovery and follow-up without account identifiers. Test database and private-object restores together on disposable data. Staff sign-in, Discourse and managed storage are unconnected. |

Configuration belongs in approved server-side secret management. Keep client secrets, webhook verification material, OAuth tokens, backup links, session tickets, device private keys and both signing authorities out of the site, browser storage, telemetry and logs. The public preview sets no analytics cookies and collects no application analytics. A future aggregate-only measurement change needs owner review and a proposed maximum retention of 30 days before collection.

## Evidence and next integrations

On 26 November the Windows production build at `df7a748` passed lint, type checking, 12 Node fixtures and six Chromium browser cases. The browser opened the public release record, searched API text from the mobile menu, exercised keyboard and reduced-motion behavior, received an offline notice, and checked private-cache and indexing headers. Synthetic account cases covered code entry, device removal and clearing a private Social conversation on sign-out. The mobile run measured 357,094 encoded resource bytes including 144,063 JavaScript bytes. The parent ecosystem homepage independently passed its 36 checks and six privacy/output tests. Hosted CI, production endpoints and real devices were outside this run.

The production account route returns HTTP 503 with private no-store and noindex until approved clients exist. The fixture suite exercises its request boundary with two synthetic sessions, an authenticated test webhook, a current provider snapshot, a receipt and device challenge/restore/removal. The browser tests inject their own synthetic server into this same boundary. They exercise owner-selected removal, sign-out and a selected code file that stays pending offline. The connected dashboard can also accept a typed code. Pending codes are held in the open tab only. An installed PC still needs a separately approved device-owned store and USB import path. The checkout URL in the fixture uses a reserved test host. Opening Stripe-hosted test Checkout, a real QOR ID sign-in, PostgreSQL concurrency, actual device keys and installed offline Ultimate all need separate evidence. Stripe describes hosted fulfillment and webhook retries in its [official guide](https://docs.stripe.com/checkout/fulfillment).

Before connecting a service, verify domain control and redirect ownership, the authorized test tenant, logged-out and expiry behavior across tabs, credential redaction, case-role boundaries and consent. Back up and restore the service and its signing metadata independently of the website. Exercise outage recovery, rollback and private incident communication on synthetic accounts before enabling any public write path.

## Website release review

The 27 November production baseline is Vercel deployment `dpl_2J3gm6na162WeCksZBxrebJp4j4r` in `astramatrix/qoros-web`. The CLI upload has no Git revision. Its source-file digests identify the deployed Meet Prism implementation. The browser controls use sample content. The compatibility route renders the repository's [PC Alpha evidence matrix](content/en/alpha/compatibility.md).

An owner reviews the exact preview after accessibility, route and account checks pass. Keep the previous immutable deployment available. If a promoted revision regresses, restore the verified previous production deployment using the existing project's rollback action. Recheck both aliases, the release archive, the unavailable account API and private indexing headers.
