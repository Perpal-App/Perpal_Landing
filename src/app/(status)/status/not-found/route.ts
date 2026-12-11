export function GET(): Response {
  return new Response("Page not found. Visit https://status.perpal.xyz/ for service status.", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
