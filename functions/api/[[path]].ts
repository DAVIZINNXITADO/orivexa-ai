const BACKEND_ORIGIN = "https://prontiva-ai.vercel.app";

export const onRequest = async ({ request }: { request: Request }) => {
  const incoming = new URL(request.url);
  const target = new URL(`${incoming.pathname}${incoming.search}`, BACKEND_ORIGIN);
  const headers = new Headers(request.headers);
  headers.set("x-original-host", incoming.host);
  headers.set("x-forwarded-host", incoming.host);
  headers.set("x-forwarded-proto", incoming.protocol.replace(":", ""));
  headers.delete("host");

  const forwarded = new Request(target, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    redirect: "manual",
  });

  return fetch(forwarded);
};
