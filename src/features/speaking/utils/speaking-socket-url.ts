/** Resolve the backend's relative socket path without changing REST routing. */
export function buildSpeakingSocketUrl(wsPath: string, ticket: string, pageOrigin: string, configuredBase?: string): URL {
  const base = new URL(configuredBase?.trim() || pageOrigin);
  if (base.protocol === "https:") base.protocol = "wss:";
  if (base.protocol === "http:") base.protocol = "ws:";
  if (!["ws:", "wss:"].includes(base.protocol) || base.username || base.password) {
    throw new Error("Invalid Speaking WebSocket base URL");
  }
  if (new URL(pageOrigin).protocol === "https:" && base.protocol !== "wss:") {
    throw new Error("Secure Speaking WebSocket required");
  }
  const url = new URL(wsPath, base);
  if (url.origin !== base.origin || !url.pathname.startsWith("/ws/speaking/")) {
    throw new Error("Invalid Speaking WebSocket path");
  }
  url.searchParams.set("ticket", ticket);
  return url;
}
