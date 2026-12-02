const STATUS_PATH = "/_service/status";
const MAINTENANCE_PATH = "/maintenance/";
const MARKER = '<meta name="acadex-service-state" content="maintenance">';
const NO_STORE = "no-store";

async function readRenderStatus(origin) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) {
      return "unavailable";
    }

    const response = await fetch(new URL("/health/ready", url), {
      cf: { cacheTtlByStatus: { "200-599": -1 } },
      redirect: "manual",
      signal: AbortSignal.timeout(4000),
    });

    if (response.status === 503 && (await response.text()).includes(MARKER)) {
      return "maintenance";
    }
    if (response.status === 200 && (await response.json()).status === "ok") {
      return "operational";
    }
  } catch {
    // An unreachable origin or an unexpected response keeps access closed.
  }
  return "unavailable";
}

const retryScript = `<script type="module">
  const displayed = document.body.dataset.serviceState;
  async function check() {
    if (!document.hidden) {
      try {
        const response = await fetch("/_service/status", {
          cache: "no-store",
          credentials: "omit",
          signal: AbortSignal.timeout(6000),
        });
        const { status } = await response.json();
        if ((response.status === 200 && status === "operational") ||
            (response.status === 503 && status !== displayed &&
              (status === "maintenance" || status === "unavailable"))) {
          location.reload();
          return;
        }
      } catch {
        // Keep the notice visible while the status endpoint is unreachable.
      }
    }
    setTimeout(check, 30000);
  }
  setTimeout(check, 30000);
</script>`;

async function serviceNotice(context, url, status) {
  let template;
  try {
    const response = await context.env.ASSETS.fetch(new Request(new URL(MAINTENANCE_PATH, url)));
    if (response.ok) template = await response.text();
  } catch {
    // The application remains closed if the static notice cannot be loaded.
  }
  if (!template?.includes(MARKER)) return "Acadex no está disponible por el momento.";

  const html = status === "maintenance" ? template : template
    .replace(MARKER, "")
    .replace('data-service-state="maintenance"', 'data-service-state="unavailable"')
    .replace("<title>Mantenimiento de Acadex</title>", "<title>Acadex no está disponible</title>");
  return html.replace("</body>", retryScript + "</body>");
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method;
  const status = await readRenderStatus(env.VITE_API_URL);
  const headers = { "Cache-Control": NO_STORE };

  if (url.pathname === STATUS_PATH) {
    if (method !== "GET" && method !== "HEAD") {
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
    }
    return new Response(method === "HEAD" ? null : JSON.stringify({ status }), {
      status: status === "operational" ? 200 : 503,
      headers: { ...headers, "Content-Type": "application/json" },
    });
  }

  if (status === "operational") {
    const response = await context.next();
    if (!response.headers.get("Content-Type")?.includes("text/html")) return response;
    const page = new Response(response.body, response);
    page.headers.set("Cache-Control", NO_STORE);
    return page;
  }

  const body = method === "HEAD" ? null : await serviceNotice(context, url, status);
  return new Response(body, {
    status: 503,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}
