/**
 * Reads a whole stream into one buffer, stopping at `limit`. `expected` (a content-length) only
 * sizes the buffer; the limit is enforced on what actually arrives. With a truthful length, or
 * none, the data is held once: no chunk list that is joined into a second copy afterwards.
 */
export async function readLimited(stream: ReadableStream<Uint8Array>, limit: number, expected: number, overLimit: () => Error): Promise<Uint8Array> {
  let buffer = new Uint8Array(expected > 0 && expected <= limit ? expected : limit);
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
      const larger = new Uint8Array(limit);
      larger.set(buffer.subarray(0, length));
      buffer = larger;
    }
    buffer.set(value, length);
    length += value.length;
  }
}
