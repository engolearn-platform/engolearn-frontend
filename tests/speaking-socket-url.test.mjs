import assert from "node:assert/strict";
import { test } from "node:test";

test("Speaking socket URL keeps local proxy and supports a configured cloud origin", async () => {
  const { buildSpeakingSocketUrl } = await import("../src/features/speaking/utils/speaking-socket-url.ts");
  const path = "/ws/speaking/session";
  assert.equal(buildSpeakingSocketUrl(path, "one-time", "http://localhost:3000").href,
    "ws://localhost:3000/ws/speaking/session?ticket=one-time");
  assert.equal(buildSpeakingSocketUrl(path, "one-time", "https://frontend.test", "").href,
    "wss://frontend.test/ws/speaking/session?ticket=one-time");
  for (const base of ["wss://backend.test", "https://backend.test"]) {
    const url = buildSpeakingSocketUrl(path, "ticket+value", "https://frontend.test", base);
    assert.equal(url.origin, "wss://backend.test");
    assert.equal(url.searchParams.get("ticket"), "ticket+value");
  }
  assert.throws(() => buildSpeakingSocketUrl(path, "ticket", "https://frontend.test", "ws://backend.test"), /Secure/);
  assert.throws(() => buildSpeakingSocketUrl("//other.test/ws/speaking/session", "ticket", "https://frontend.test", "wss://backend.test"), /path/);
  assert.throws(() => buildSpeakingSocketUrl(path, "ticket", "https://frontend.test", "ftp://backend.test"), /base URL/);
});
