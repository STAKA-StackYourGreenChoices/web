# Web v2 handoff

The v1 baseline, WD1-WD7, and Thols' WT1-WT5 are merged into `main`.
WD8 is rebased onto that combined base; its PR targets `main`.

| Issue | Branch | Scope |
| --- | --- | --- |
| STA-35 | STA-35-web-account-legal | Account, privacy/terms, trusted client IP |
| STA-36 | STA-36-web-phone-otp | Phone sign-in and account sign-in methods |
| STA-37 | STA-37-web-account-data | Private export and confirmed deletion |
| STA-38 | STA-38-web-brand-portal-shell | Membership-gated portal and switcher |
| STA-39 | STA-39-web-brand-onboarding | Applications, reviews, team and settings |
| STA-40 | STA-40-web-events-analytics | Views, activity, counts and scoped analytics |
| STA-41 | STA-41-web-notifications | Inbox, unread bell and preferences |
| STA-42 | STA-42-web-reward-points | History, rules and manual adjustments |

## API contracts and integration boundaries

Implemented requests follow the D1â€“D8 API code and OpenAPI, rather than assuming
the web plan's endpoint wording is exact. The supplementary `PLAN_web.md` and
`PLAN_api.md` referenced by the supplied plans were not present in this checkout.

- D5 currently has no role-change, existing-brand-claim, approved-logo replacement,
  or admin membership-list endpoint. The UI supports new applications and rejected
  resubmission, invitations with a role, removal and the available profile fields.
  Existing-brand lookup explains that an owner must invite the user. These missing
  operations require an API extension; they are not simulated by destructive
  remove/reinvite workarounds.
- Suspended owners can see their reason through `/me/brand-applications`. The API
  does not disclose that reason to non-owner members; they see inactive status and
  a prompt to contact their owner. Inactive portal routes never expose edit forms.
- `/public/events` currently accepts tag slugs only and deduplicates using daily
  IP hashes. `ViewBeacon` is mounted on `/t/[slug]`. The public wardrobe route is now merged, but wardrobe tracking still needs
  API support before a beacon can be mounted there. The one-day `staka_aid` cookie is reserved
  for that integration; it does not override current API deduplication. No raw
  visitor identifier is sent as a new undocumented API field.
- Web `SHARE_CLICKED` becomes API `SHARED`. Unknown share channels become `other`.
  These events do not prove publication. `SCAN` is recorded when a scanned product
  is added to the user's wardrobe; the API requires an owned card ID.
- Notification rows have no target URL/entity ID, and the list returns at most 100
  items. The bell counts unread items in that list, not an invented global total.
  Target links require a future API response extension. Web push registration is
  outside this scope; preferences affect already registered devices.
- `/users` returns an array with search/page/limit but no point balances. Admin
  search and audited adjustments work; balance lookup is explicitly unavailable
  until the API exposes it. Adjustment request IDs are retained during retries.
- WT4 owns claims, catalog and import; WT6/WT7 own redemption and reward management.
  WT1-WT5 are integrated; only the upcoming reward-management slots remain
  placeholders. WT6 can place its catalog at `/rewards` alongside `/rewards/history`.

## Deployment

Set `API_URL` and `WEB_APP_URL` on the web server. To preserve visitor IPs, configure
an ingress that overwrites one single-IP header, block direct public access to Next,
and set `CLIENT_IP_HEADER` to that header (for example `x-real-ip`). Add the web
server's exact IP/narrow CIDR to API `TRUSTED_PROXY_IPS`. Forwarding is off by default;
never enable it for untrusted client-supplied headers.

Server Actions allow 11 MB for two 5 MB application uploads plus multipart overhead.
Each file is separately validated, and API magic-byte checks remain authoritative.
Tokens remain in HTTP-only cookies. Invitation links and exports must stay private.
Complete operator/contact, processor and retention details in the legal copy before
public launch; the draft pages do not claim full legal compliance.

Analytics uses accessible server-rendered labeled bars, so no chart dependency was
added. No new runtime package is required by these branches.

## Verification

Run `pnpm typecheck`, `pnpm lint:ci`, `pnpm test:unit`, and `pnpm build`.
Type checking generates Next route types first, including on clean checkouts.

Browser contract checks use a separate, loopback-only fixture, not the deployed API:

1. Run `node e2e/fixtures/api.mjs` (port 7171).
2. Build/start the web app with `API_URL=http://127.0.0.1:7171` and
   `WEB_APP_URL=http://127.0.0.1:3000`.
3. Set `PREVIEW_URL=http://127.0.0.1:3000` and `CONTRACT_TESTS=1`, then run
   `pnpm exec playwright test --project=chromium --workers=1`.

The fixture tests real server rendering/actions, forms, cookies and browser behavior
against explicit API shapes. It does not replace live API integration, real SMS,
SMTP/Firebase delivery, storage validation, or Thols' future integrations.
Phone and desktop screenshots are written to ignored `test-results/` by the v2 test.
Never deploy the fixture or point a production web server at it.
