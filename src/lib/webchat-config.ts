/**
 * What the website chat backend (GET /api/dewee/config) offers, read once per page and shared by
 * the floating advisor and the live demos. No answer, a refusal or a malformed body all mean
 * "no chat here", so every caller fails closed.
 */
export type WebchatAgent = { id: string; name?: string };
export type WebchatConfig = { agents: WebchatAgent[]; defaultAgent?: string };

export const WEBCHAT_ENDPOINT = "/api/dewee";

/** Keeps only the fields the site relies on; anything unexpected yields null. */
export function parseWebchatConfig(body: unknown): WebchatConfig | null {
  if (!body || typeof body !== "object") return null;
  const { agents, defaultAgent } = body as { agents?: unknown; defaultAgent?: unknown };
  if (!Array.isArray(agents)) return null;
  const list: WebchatAgent[] = [];
  for (const a of agents) {
    if (!a || typeof a !== "object") continue;
    const { id, name } = a as { id?: unknown; name?: unknown };
    if (typeof id === "string" && id) list.push(typeof name === "string" ? { id, name } : { id });
  }
  return { agents: list, defaultAgent: typeof defaultAgent === "string" ? defaultAgent : undefined };
}

/**
 * Whether the backend lists this agent. An empty list never matches: a backend that names no
 * agents gives the site nothing to check a sandbox against.
 */
export const offersAgent = (config: WebchatConfig | null, agent: string): boolean =>
  !!config && config.agents.some((a) => a.id === agent);

export async function loadWebchatConfig(fetcher: typeof fetch = fetch): Promise<WebchatConfig | null> {
  try {
    const res = await fetcher(`${WEBCHAT_ENDPOINT}/config`, { headers: { accept: "application/json" } });
    if (!res.ok) return null;
    return parseWebchatConfig(await res.json());
  } catch {
    return null;
  }
}

let pending: Promise<WebchatConfig | null> | undefined;

/** The page's one config request; later callers reuse its answer. */
export function webchatConfig(): Promise<WebchatConfig | null> {
  pending ??= loadWebchatConfig();
  return pending;
}
