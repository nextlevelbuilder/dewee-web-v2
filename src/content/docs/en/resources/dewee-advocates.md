---
title: Dewee Advocates guide
description: "The rules of Dewee Advocates, explained: referral links and the split, qualified customers, tiers and grace, cash and credits, payout days and refunds."
section: resources
order: 6
updated: 2026-12-06
---

Dewee Advocates is the referral program for people who recommend dewee. You share a link, the buyer gets a discount, and you earn a commission on their first purchase. The program page is [dewee.sh/referral](/referral).

> **Status:** not open for sign-up yet. Sign-up will open from your own dewee account. Where the program is off, its hosted page and API answer 404. Nothing in this guide is an offer until the program is open for your account.

## Your account and links

The program runs on your personal dewee account; no workspace is needed. When you join, you accept the program terms in your account and get a referral link with a twelve-character code. You can make more links, for example one per campaign.

A link can land on three places. Add the destination to the link:

| Add to your link | Lands on |
|---|---|
| nothing | Pricing |
| `?to=license` | Self-install licence checkout |
| `?to=app` | Sign up or sign in |

A link is also reachable on the website as `dewee.sh/r/<code>`. Both addresses go to the same hosted link. If a link is unknown, paused or the program is off, the visitor still reaches the link's destination (pricing by default), without a discount. A code that cannot exist, typed on `dewee.sh/r/`, lands on the program page. The hosted checkout always shows the real price before anyone pays.

## The split

Each tier has a cap: the share of the list price, before tax, that a sale can pay out. You decide how much of it goes to the buyer as a discount; the rest is your commission. The split moves in whole percentage points. A new link splits the cap half and half.

At the Explorer cap of 20%, on a $500 licence:

| Split (buyer/you) | Buyer's discount | Your commission | Buyer pays |
|---|---|---|---|
| 10/10 (default) | $50 | $50 | $450 |
| 15/5 | $75 | $25 | $425 |
| 20/0 | $100 | $0 | $400 |
| 0/20 | $0 | $100 | $500 |

A product can have its own cap, and the lower cap applies. Both eligible products, the Self-install licence and hosted plans, are capped at 30%. Checkouts already open keep the split they were priced with.

## Qualified customers

- A purchase counts when it is the buyer's first, made within 90 days of clicking your link.
- Renewals and plan changes do not earn.
- After 30 days without a refund the buyer is a qualified customer and your commission becomes available.
- A purchase through your own link, or by someone in a workspace you share, earns nothing.
- A sale earns once. If you are also a Builder, it earns under whichever program pays more for that product.

## Tiers

Your tier follows the qualified customers you brought in the last 90 days.

| Tier | Cap | To reach | To keep |
|---|---|---|---|
| Explorer | 20% | from your first day | — |
| Advocate | 25% | 4 customers | 2 customers |
| Champion | 30% | 12 customers | 8 customers |

If you fall below what your tier needs, a 14-day grace starts. Recover within it and nothing changes. If it runs out, you move down one tier. Higher tiers are not offered.

## Cash or Dewee Credits

- **Cash.** Request a payout once at least $50 is available. Your account shows the fee, any withholding and the exchange rate before you confirm. Payouts are made by bank transfer or PayPal, where your country is supported.
- **Dewee Credits.** Convert available commission from $1. Credits pay for a Self-install licence or a workspace's annual plan at checkout. A renewal is charged at the full price. A purchase paid with credits earns no reward and cannot be combined with a promo code or a referral.

## Payout days

A month's payout requests are gathered into a batch on days 1–10 of the next month, Vietnam time (UTC+7). One person on the finance team approves the batch and another pays it, so the money can arrive after day 10. No payout moves money automatically.

## Refunds

A full refund during the 30-day hold cancels the commission; a partial refund reduces it in proportion. A refund after it was paid out is recovered from your future commission.

## Sharing fairly

- Say that it is a referral link and that you may earn a commission, in the post itself.
- Describe what dewee did for you. Do not promise results, prices or features dewee does not publish.
- Share where people want to hear it. No unsolicited messages.

## CLI and assistants

To read your account and links from the CLI, an AI assistant or a self-hosted dewee, see [Personal referral account connections](/docs/resources/personal-referral-connections).
