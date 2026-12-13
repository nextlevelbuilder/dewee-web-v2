/// <reference types="astro/client" />

/** Bindings and vars declared in wrangler.jsonc, plus optional secrets set with `wrangler secret put`. */
interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  KV: KVNamespace;
  SESSION: KVNamespace;
  MEDIA: R2Bucket;
  CHAT_ROOM: DurableObjectNamespace<import("./lib/server/chat-room").ChatRoom>;
  SITE_URL: string;
  CDN_URL: string;
  ENVIRONMENT: "production" | "staging" | "development";
  LEGACY_DOCS_REDIRECT_MODE?: string;
  CHANGELOG_REPO: string;
  /** Read-only GitHub token for the hourly changelog sync (optional). */
  GITHUB_TOKEN?: string;
  /** Cloudflare Access team domain, e.g. `nextlevelbuilder.cloudflareaccess.com`; enables Access sign-in (optional). */
  CF_ACCESS_TEAM_DOMAIN?: string;
  /** Cloudflare Access application audience tag (optional). */
  CF_ACCESS_AUD?: string;
  /** Resend key for admin sign-in codes (optional; API-key sign-in works without it). */
  RESEND_API_KEY?: string;
  /** Sender for Resend mail, e.g. `dewee <hi@dewee.sh>` (optional; defaults to noreply@dewee.sh). */
  RESEND_FROM_EMAIL?: string;
  /** Discord webhook that receives new chat sessions, chat leads, handoffs, the daily chat digest and form leads (optional). */
  DISCORD_WEBHOOK_URL?: string;
  /** Where visitor chat messages are forwarded for dewee's own agent to answer (optional). */
  CHAT_AGENT_WEBHOOK_URL?: string;
  /** Per-IP and site-wide counters for the website chat. */
  CHAT_LIMITER: DurableObjectNamespace<import("./lib/server/chat-limiter").ChatLimiter>;
  /** HMAC key for signed chat sessions and hashed visitor IPs; without it the chat runs unsigned and the agent stays off (secret). */
  CHAT_SESSION_SECRET?: string;
  /** Kill switch: the dewee advisor agent answers only when this var is "true". */
  CHAT_AGENT_ENABLED?: string;
  /** Agent replies allowed per UTC day across the site (default 500); past it visitors get the FAQ. */
  CHAT_AGENT_DAILY_BUDGET?: string;
  /** Base URL of the dewee runtime that hosts the advisor agent, e.g. https://dewee.zuey.me. */
  DEWEE_CHAT_AGENT_URL?: string;
  /** Agent key or id of the advisor agent on that runtime. */
  DEWEE_CHAT_AGENT_ID?: string;
  /** Runtime API key used only for the advisor chat (secret). */
  DEWEE_CHAT_AGENT_API_KEY?: string;
  /** Website chat widget (dewee-webchat, CCP transport): ingress URL and integration id from the CCP "Website chat" page. */
  DEWEE_CCP_CHAT_URL?: string;
  DEWEE_WEBCHAT_INTEGRATION_ID?: string;
  /** `dwc_…` integration secret (secret). */
  DEWEE_WEBCHAT_INTEGRATION_SECRET?: string;
  /** 32+ random chars that sign widget visitor tokens (secret). */
  DEWEE_WEBCHAT_SECRET?: string;
  /** Cloudflare Turnstile site key (public) and secret key (secret); both unset skips the challenge. */
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  /** Repository (`owner/name`) that docs change proposals target; unset turns the docs tools off. */
  DOCS_GITHUB_REPO?: string;
  /** Branch that docs pull requests go into (default `dev`). */
  DOCS_GITHUB_BASE?: string;
  /** GitHub App for docs proposals: app id, installation id and private key PEM (secrets). */
  DOCS_GITHUB_APP_ID?: string;
  DOCS_GITHUB_APP_INSTALLATION_ID?: string;
  DOCS_GITHUB_APP_PRIVATE_KEY?: string;
  /** Fallback when no GitHub App is set: a fine-grained token for the docs repository only (secret). */
  DOCS_GITHUB_TOKEN?: string;
  /**
   * Origin of the hosted app that serves `GET /api/public/programs`, e.g. `https://app.dewee.sh`. Unset means the
   * program pages render their static copy and offer no call to action.
   */
  DEWEE_PROGRAMS_ORIGIN?: string;
  /**
   * Origin of the hosted app that serves `GET /api/public/blueprints/<slug>`, e.g. `https://app.dewee.sh`. Unset means
   * no remix page renders and `/r/<slug>` behaves as an unknown referral link.
   */
  DEWEE_BLUEPRINTS_ORIGIN?: string;
}

/** Types `env` from "cloudflare:workers" with the same bindings. */
type WorkerEnv = Env;
declare namespace Cloudflare {
  interface Env extends WorkerEnv {}
}

declare namespace App {
  interface Locals {
    cfContext?: ExecutionContext;
  }
}
