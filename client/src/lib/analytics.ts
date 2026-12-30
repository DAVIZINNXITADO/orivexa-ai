export type AnalyticsEventType =
  | "page_view"
  | "tool_open"
  | "generation_success"
  | "generation_error"
  | "credit_spend"
  | "ad_impression";

export type AnalyticsEvent = {
  id: string;
  type: AnalyticsEventType;
  at: string;
  sessionId: string;
  path?: string;
  toolId?: string;
  format?: string;
  tokens?: number;
  credits?: number;
  model?: string;
  errorCode?: string;
};

type TrackEvent = Omit<AnalyticsEvent, "id" | "at" | "sessionId">;

const STORAGE_KEY = "orivexa.analytics.events.v1";
const SESSION_KEY = "orivexa.analytics.session.v1";
const MAX_EVENTS = 1500;
const RETENTION_DAYS = 90;

function getSessionId() {
  if (typeof window === "undefined") return "server";
  const existing = sessionStorage.getItem(SESSION_KEY);
  if (existing) return existing;
  const value = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  sessionStorage.setItem(SESSION_KEY, value);
  return value;
}

export function readAnalyticsEvents(): AnalyticsEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((event): event is AnalyticsEvent => Boolean(event && typeof event === "object" && typeof (event as AnalyticsEvent).type === "string" && typeof (event as AnalyticsEvent).at === "string"));
  } catch {
    return [];
  }
}

export function trackEvent(event: TrackEvent) {
  if (typeof window === "undefined") return;
  try {
    const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
    const next: AnalyticsEvent[] = [
      ...readAnalyticsEvents().filter((item) => Date.parse(item.at) >= cutoff),
      { ...event, id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, at: new Date().toISOString(), sessionId: getSessionId(), path: event.path || window.location.pathname },
    ].slice(-MAX_EVENTS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Telemetria nunca deve bloquear o uso do produto.
  }
}

export function clearAnalyticsEvents() {
  if (typeof window !== "undefined") localStorage.removeItem(STORAGE_KEY);
}

export function analyticsCsv(events: AnalyticsEvent[]) {
  const headers = ["data_hora", "tipo", "rota", "ferramenta", "formato_anuncio", "tokens", "creditos", "modelo", "codigo_erro"];
  const rows = events.map((event) => [event.at, event.type, event.path || "", event.toolId || "", event.format || "", event.tokens ?? "", event.credits ?? "", event.model || "", event.errorCode || ""]);
  return [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
}
