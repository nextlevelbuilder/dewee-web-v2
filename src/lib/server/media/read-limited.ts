/**
 * Reads a whole stream into one buffer, stopping at `limit`. `expected` (a content-length) only
 * sizes the buffer; the limit is enforced on what actually arrives. With a truthful length the data
 * is held once; without one the buffer starts small and doubles, so a small file stays small.
 */
export async function readLimited(stream: ReadableStream<Uint8Array>, limit: number, expected: number, overLimit: () => Error): Promise<Uint8Array> {
  let buffer = new Uint8Array(expected > 0 && expected <= limit ? expected : Math.min(limit, 256 * 1024));
  let length = 0;
  const reader = stream.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return buffer.subarray(0, length);
    if (length + value.length > limit) {
      await reader.cancel().catch(() => {});
      throw overLimit();
    }
    if (length + value.length > buffer.length) {
      const larger = new Uint8Array(Math.min(limit, Math.max(length + value.length, buffer.length * 2)));
      larger.set(buffer.subarray(0, length));
      buffer = larger;
    }
    buffer.set(value, length);
    length += value.length;
  }
}
