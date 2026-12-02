import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { onRequest } from "../functions/_middleware.js";

const notice = readFileSync("public/maintenance/index.html", "utf8");

function context(path, method = "GET", origin = "https://api.example.test") {
  return {
    request: new Request(new URL(path, "https://acadex.example.test"), {
      method,
      headers: { Authorization: "Bearer synthetic", Cookie: "test=1" },
    }),
    env: {
      VITE_API_URL: origin,
      ASSETS: { fetch: vi.fn(async () => new Response(notice)) },
    },
    next: vi.fn(async () => new Response("SPA", { headers: { "Content-Type": "text/html" } })),
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("Pages maintenance gate", () => {
  it("blocks direct routes and reports planned maintenance without upstream CORS", async () => {
    const fetch = vi.fn(async () => new Response(notice, { status: 503 }));
    vi.stubGlobal("fetch", fetch);

    const direct = context("/panel/tareas?filtro=activas");
    const response = await onRequest(direct);

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).toContain('data-service-state="maintenance"');
    expect(direct.next).not.toHaveBeenCalled();
    expect(direct.env.ASSETS.fetch.mock.calls[0][0].url).toBe("https://acadex.example.test/maintenance/");
    expect(fetch.mock.calls[0][0].href).toBe("https://api.example.test/health/ready");
    expect(fetch.mock.calls[0][1]).not.toHaveProperty("headers");

    const status = await onRequest(context("/_service/status"));
    expect(status.status).toBe(503);
    expect(await status.json()).toEqual({ status: "maintenance" });
  });

  it.each([
    ["a generic 503", () => new Response("Platform unavailable", { status: 503 })],
    ["a readiness error", () => Response.json({ detail: "PostgreSQL" }, { status: 503 })],
    ["a redirect", () => Response.redirect("https://example.test/")],
    ["a 200 HTML page", () => new Response(notice, { status: 200 })],
    ["a network failure", () => { throw new TypeError("connection failed"); }],
  ])("fails closed for %s without advertising planned maintenance", async (_, response) => {
    vi.stubGlobal("fetch", vi.fn(response));
    const direct = context("/iniciar-sesion");
    const page = await onRequest(direct);
    const html = await page.text();

    expect(page.status).toBe(503);
    expect(html).toContain('data-service-state="unavailable"');
    expect(html).not.toContain('name="acadex-service-state"');
    expect(direct.next).not.toHaveBeenCalled();
    const status = await onRequest(context("/_service/status"));
    expect(await status.json()).toEqual({ status: "unavailable" });
  });

  it("allows the same route again only when readiness returns the expected JSON", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(notice, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ status: "ok" }));
    vi.stubGlobal("fetch", fetch);
    const direct = context("/panel/tareas");

    expect((await onRequest(direct)).status).toBe(503);
    const page = await onRequest(direct);
    expect(page.status).toBe(200);
    expect(page.headers.get("Cache-Control")).toBe("no-store");
    expect(await page.text()).toBe("SPA");
    expect(direct.next).toHaveBeenCalledTimes(1);

    const status = await onRequest(context("/_service/status"));
    expect(status.status).toBe(200);
    expect(await status.json()).toEqual({ status: "operational" });
  });

  it("blocks a POST and omits the body on HEAD when the API is under maintenance", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(notice, { status: 503 })));

    expect((await onRequest(context("/"))).status).toBe(503);
    const post = context("/panel/tareas", "POST");
    expect((await onRequest(post)).status).toBe(503);
    expect(post.next).not.toHaveBeenCalled();
    const head = await onRequest(context("/panel/tareas", "HEAD"));
    expect(head.status).toBe(503);
    expect(await head.text()).toBe("");
  });

  it("keeps access closed if the runtime binding is invalid", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const direct = context("/panel", "GET", "https://api.example.test/api/v1");

    const response = await onRequest(direct);
    expect(response.status).toBe(503);
    expect(fetch).not.toHaveBeenCalled();
    expect(direct.next).not.toHaveBeenCalled();
  });
});
