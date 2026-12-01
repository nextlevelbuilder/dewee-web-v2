---
title: Support and billing
description: Find guidance, open and follow support tickets, request runtime packages, then manage the Annual plan, payment method, invoices and refunds for your workspace.
section: console
order: 14
screens: [support, billing]
updated: 2026-11-30
---

**Support** is where you ask for help with your workspace: find guidance, open a ticket, or request a runtime package. **Billing** is where a dewee AaaS workspace manages its subscription, payment method, invoices and refunds. On Dedicated and On-Premises, access comes from your annual licence instead, so there is no plan to buy here.

## Who can use it

| Area | Who |
|---|---|
| Support, tickets and package requests | `packages.request` |
| Billing: subscribe, payment method, invoices, billing portal | `billing.manage` |
| Refund | Workspace owner only, even if a custom role grants `billing.manage` |

Without `billing.manage`, **Billing** shows **You can’t manage billing**. See [Members, roles and API keys](/docs/console/members-roles-and-api-keys).

## Support

Support requests are scoped to your workspace. The **Support** page has these cards:

- **Guidance topics**: short answers for **Access issue**, **Data or privacy concern**, **Package request**, **Provisioning stuck** and **Unexpected billing charge**. Use **Search guidance…** to filter them.
- **Contact**: how to reach your operator, with a **New ticket** button.
- **Tenant reference**: the reference to quote when you contact support. If the runtime is not connected yet, share your workspace ID instead.
- **Recent tickets**: your latest tickets, with **View all tickets**.
- **Runtime packages**: a link to **Open package request**.

If tickets are not set up for your deployment, the page shows **Tickets are not available**. Use a package request or contact your operator instead.

::shot{id="support"}

Never paste API keys, licence keys or runtime tokens into a ticket or message.

### Open a ticket

1. On **Support**, select **New ticket**.
2. Enter a **Subject** (2 to 160 characters) and a **Description** (10 to 4,000 characters).
3. Select **Submit ticket**. The ticket opens on its own page with its number.

**Tickets** lists every ticket in the workspace, 20 per page. Use **Search tickets…**, filter by **Status** (**Opened**, **Pending** or **Closed**) and sort by **Newest** or **Oldest**.

Open a ticket to read the **Conversation**. Only replies meant for you appear there; the operator's internal notes do not. To answer, type in **Message** under **Reply** (up to 4,000 characters) and select **Send reply**. A closed ticket can't take replies, so open a new ticket if you need more help.

### Request a runtime package

1. Select **Open package request**.
2. Choose the **Ecosystem**: Python, npm, GitHub binary or System package.
3. Enter the **Package name** and, if needed, a **Version constraint**. Leave the constraint empty for the latest stable release.
4. Explain the **Reason** in at least 10 characters, and add **Security notes** if the reviewer should know something.
5. Select **Submit request**. The operator reviews it.

The page also says whether runtime package installs are enabled for your workspace, and lists the **Current curated profile**. On Shared AaaS, packages come from a profile the operator curates, so a request is how you get a new one. See [Built-in tools, MCP servers and hooks](/docs/console/tools-mcp-and-hooks).

## Billing

On dewee AaaS, a workspace is either on the free plan or the single **Annual plan**, billed at $500 a year. There is no free trial, and a 14-day refund window applies.

::shot{id="billing"}

> [!NOTE]
> The plan names, prices, usage bars and payment card in this screenshot are sample data. dewee AaaS has one Annual plan; see [Pricing](/pricing) for current prices.

The page has these cards:

- **Current plan**: the plan and its status, the billing owner, the price, the **Renewal** date, your limits and the features included.
- **Payment method**: select **Update in secure portal** to change it. Before you subscribe, it shows **No payment method yet**.
- **Plans**: compares the free plan and the **Annual plan**. Your plan is marked **Current**, and the Annual plan is marked **Unlocks channels**.
- **Invoices & receipts**: select **Open invoices & receipts** to download invoices and payment receipts.

### Claim complimentary access

Where claiming by verified email is available, sign in at [the claim page](https://console.dewee.sh/claim) with the verified address the gift was sent to. Under **Gifts waiting for you**, choose **Apply** and select an owned workspace if asked. If the gift is missing, check that the account email is verified and matches the recipient address, and that the claim window has not expired. If this option is not available yet, use the claim link or code supplied by the sender.

A magic-link sign-in verifies your address. A linked Google or GitHub sign-in also works when the provider-verified address matches your account email. If GitHub shares no verified address, follow the guidance on the sign-in page.

You can also open a claim link or enter a code on the claim page, or use the workspace Billing card. Opening a link does not redeem it: select **Apply** to confirm. During sign-in or workspace setup the code is held for 30 minutes, including when a magic link opens in another tab or your session expires during setup. Sign in again to resume. Sign-out clears it; a plain claim page does not reuse a previous account's held code. After the handoff expires, reopen the link or paste the code again. Self-install recipients claim on the hosted page, then follow the normal activation steps.

### When a complimentary grant takes effect

A hosted grant gives the workspace Annual access through the displayed end date. A self-install grant gives the recipient a licence with the same end date for activation and offline use. A grant creates no paid subscription or order. Dedicated and On-Premises infrastructure require separately provisioned service.

A security hold takes precedence. Otherwise an active or trialing paid subscription takes priority over a grant, followed by a current grant, then the underlying subscription or Free plan. Ending a grant alone does not schedule deletion of workspace data. Hosted access is reevaluated on a plan read, and idle workspaces are reconciled within 15 minutes. Revocation ends hosted grant access immediately. A self-install runtime observes revocation at its next heartbeat or when offline grace expires, no later than the grant end. See [operator grant commands](/docs/runtime/cli).

### Use a discount code

For a self-install purchase, open the hosted code checkout at `/buy/license/code`. For a hosted Annual workspace, a caller with billing management permission can supply the code in the checkout request below. Review the estimate, then check the final amount and taxes at Polar. A code replaces an automatic discount and applies to the first purchase. Renewals use the regular price. Codes use 3–64 letters or digits after spaces and dashes are removed and are case-insensitive.

From the hosted customer app, these same-origin requests check eligibility before checkout:

| Product | Preview request |
|---|---|
| Self-install | `POST /api/billing/self-install/promo-code` with `{"code":"<code>"}`. |
| Hosted Annual | `POST /api/workspaces/{workspaceId}/billing/promo-code` with `{"promoCode":"<code>"}`. Then call `POST /api/workspaces/{workspaceId}/billing/checkout` with `{"planCode":"annual","promoCode":"<code>"}`. |

A rejected code returns HTTP 422 and a reason such as invalid, expired, exhausted, ineligible product or customer, or already redeemed. If a checkout with a different code or no code is already open, finish it or wait for expiry before retrying (HTTP 409). Preview and checkout share a limit of 10 code attempts per hour, per IP for self-install and per workspace for Annual. If you reach it, wait before trying another code (HTTP 429).

### Subscribe

1. Select **Subscribe** on the **Annual plan**.
2. Complete checkout on the payment page.
3. Back in the console, the page shows **Confirming your subscription**. Access activates once payment is confirmed.

If you leave checkout unfinished, **Resume checkout** takes you back until it expires. The page shows when your checkout expires. Channels need the Annual plan: opening **Channels** on the free plan sends you here, and once the plan is active a link takes you back.

### Manage the subscription

- **Open billing portal** manages an active subscription.
- **Payment failed** means you should select **Update billing details** before the subscription is suspended.
- **Cancelling** means access continues until the current billing period ends. Select **Resubscribe** to keep it.

When a subscription is **Suspended** or **Refunded**, workspace access is disabled. The page shows the date until which your data is kept before a scheduled purge; select **Re-subscribe** before then to keep it.

### Request a refund

Only the workspace owner sees the **Refund** card. Within the refund window, the owner can ask for a full refund:

1. Check the days remaining in the **Refund** card.
2. Select **Request refund** and confirm.

After the window closes, the card says so.

> [!WARNING]
> A refund takes effect immediately. Chat, API keys and provider setup are disabled for the workspace as soon as you confirm.

### Dedicated and On-Premises

A workspace that runs on infrastructure you manage shows the plan as **Self-hosted**: billing is handled through your licence, not this page. The **Dedicated runtime** card's **Open activation** button leads to **License binding**, where the owner binds the annual licence key. See [Settings and backup](/docs/console/settings-and-backup).

## Reopening a support ticket

Save the ticket link with its `dtk_` identifier. Earlier links with an issue number still open the ticket and accept replies. If submission times out, retry the same form. Retrying or submitting it twice preserves one ticket. A **Filed by agent** badge identifies tickets created by an agent.

Self-hosted operators configure `GITHUB_SUPPORT_REPO` as `owner/name` for new tickets. An invalid value prevents ticket creation. When moving repositories, `GITHUB_SUPPORT_LEGACY_REPOS` accepts a comma-separated list of previous repositories so existing tickets stay accessible. Apply the self-hosted support migration `0055` during upgrade.

## Related

- [Settings and backup](/docs/console/settings-and-backup)
- [Built-in tools, MCP servers and hooks](/docs/console/tools-mcp-and-hooks)
- [Channels, pairing and contacts](/docs/console/channels-and-contacts)
- [Licence activation](/docs/runtime/licence)
- [Choose a deployment](/docs/get-started/deployment-options)
