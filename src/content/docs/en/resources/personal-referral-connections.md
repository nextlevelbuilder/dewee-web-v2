---
title: Personal referral account connections
description: Review the access a Dewee Advocates connection gives your CLI, assistant or self-hosted server, check its status and revoke the grant from your hosted account.
section: resources
order: 5
updated: 2026-11-30
---

<span id="dewee-advocates">Dewee v3.65.0 supports personal account connections for Dewee Advocates.</span> The hosted program is off by default. Its `/referrals` page and API return 404 where it is disabled. A self-hosted installation or installed CLI does not establish program availability. <span id="in-the-web-app-referrals">If you already have access, sign in to your own hosted account to see the features enabled for you.</span> No workspace is required.

## On a self-hosted Dewee

When the self-hosted operator enables account connections, open `/referrals` on that installation and select **Connect to dewee.sh**. It displays a short code. Follow the sign-in link in your own browser, enter the code and check the named server before approving. Return to the self-hosted page to see the connection state. If the code expires, start a new request.

The self-hosted server holds the resulting credential. The referral links, balances and payout records it displays come from your hosted account. The server operator could exercise any action allowed by that credential. Connect only a server you trust. Enrollment and payout destination changes require the signed-in hosted account.

Select **Disconnect** to remove the link and revoke the grant. If the hosted account could not be reached, the local link is removed. Open your hosted account's connected tools and revoke the grant there as well.

<span id="payout-timing">For payout timing, check the status shown in your hosted account where payouts are available.</span>

## Personal referral grants

A personal referral grant authorizes a client to act on **your own referral account**. It cannot authorize workspace or platform administration, enroll an account, change a payout destination or create another grant. Where the hosted features are enabled, the grant can read account information and masked payout details, manage your links, convert commission to credits, or request or cancel a payout. Review any confirmation before authorizing a change.

<span id="from-the-cli-dewee-referral">For the CLI</span>, run `dewee referral login`, review the client label in your signed-in browser and approve the short code. The CLI stores the grant locally. Use these commands to see your connection and revoke a grant you no longer use:

```bash
dewee referral status
dewee referral grants list
dewee referral grants revoke <grantId> --yes
```

A grant expires 90 days after approval. An account can have up to 10 active grants. Revocation is enforced on the next request. If the hosted deployment disables personal grants, a new connection cannot complete.

<span id="from-an-assistant-mcp">A trusted assistant</span> can use the hosted `/api/referrals/mcp` endpoint with a personal referral grant. For example, `referral_get_profile` reads your profile and `referral_list_grants` lists your connections. Tools that reserve funds require explicit confirmation. Configure the credential in your client's secret settings and keep grants and browser cookies out of chat.
