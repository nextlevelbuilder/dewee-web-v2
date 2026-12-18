/**
 * The site's old self-built chat kept one Durable Object per conversation (ChatRoom) and a
 * site-wide counter (ChatLimiter). The website chat now runs on the dewee-webchat widget and the
 * dewee CCP, so nothing routes to them. The classes stay exported, empty, because removing a
 * Durable Object class needs a `deleted_classes` migration that erases its stored transcripts;
 * that is a separate, deliberate step. Any request that still reaches one gets 410 Gone.
 */
import { DurableObject } from "cloudflare:workers";

const gone = () => new Response("Gone", { status: 410 });

export class ChatRoom extends DurableObject<Env> {
  override async fetch(): Promise<Response> { return gone(); }
}

export class ChatLimiter extends DurableObject<Env> {
  override async fetch(): Promise<Response> { return gone(); }
}
