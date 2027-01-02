/**
 * Interface strings for the OAuth consent page and the connected-apps page. English-only, like
 * the rest of /admin: only the super admins ever see them.
 */
export const OAUTH_UI = {
  consent: {
    title: "Authorize MCP client",
    sendsTo: "After you allow it, the app is sent back to",
    unverified: "The app chose its own name, so trust the address above, not the name.",
    signedInAs: "Signing in as",
    scopes: "Allow this app to",
    writeNote: "Only reading pages, posts and docs is selected by default. Other permissions require your choice.",
    ttl: "Access tokens last one hour and refresh for up to 30 days. Revoke the connection any time under Connected apps; removing your address from the admin allowlist also cuts the app off.",
    allow: "Allow",
    deny: "Deny",
    noScope: "Tick at least one permission, or choose Deny.",
  },
  scopeLabels: {
    "pages:read": "Read landing pages",
    "pages:write": "Create, edit, publish and delete landing pages",
    "posts:read": "Read blog posts",
    "posts:write": "Create, edit, publish and delete blog posts",
    "media:write": "Upload images and videos, also from a link",
    "leads:read": "Read leads (names and emails from the site's forms)",
    "docs:read": "Read the /docs pages",
    "dashboard:read": "Read site-wide content, lead and active key counts",
    "audit:read": "Read the site-wide admin audit log",
    "widgets:read": "Read widget responses and export private survey answers",
    "keys:read": "List all admins’ API key metadata",
    "keys:write": "Start key creation in the browser and revoke any site API key",
    "connections:read": "List all admins’ connected apps",
    "connections:write": "Disconnect any site admin’s authorized app",
    "docs:write": "Propose /docs changes as GitHub pull requests",
  } as Record<string, string>,
  connections: {
    title: "Connected apps",
    lede: "MCP clients such as ChatGPT and Claude that signed in with OAuth. Revoking one deletes its tokens, so it is signed out at once and must ask for access again.",
    app: "App",
    account: "Account",
    scopes: "Permissions",
    since: "Connected",
    expires: "Expires",
    revoke: "Revoke",
    confirmRevoke: "Revoke this connection? The app loses access immediately.",
    revoked: "Connection revoked.",
    notFound: "That connection no longer exists.",
    none: "No apps are connected with OAuth.",
  },
} as const;
