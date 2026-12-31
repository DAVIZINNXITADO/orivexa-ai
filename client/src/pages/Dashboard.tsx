import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { analyticsCsv, readAnalyticsEvents, type AnalyticsEvent } from "@/lib/analytics";
import { BarChart3, ChevronRight, Download, ExternalLink, AlertTriangle, Gauge, LineChart, LogOut, RefreshCw, Sparkles, Target, TrendingUp, Users, Zap } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";

type Period = 7 | 30 | 90;
type AdsterraStats = { impressions: number; clicks: number; ctr: number; cpm: number; revenue: number };

const toolNames: Record<string, string> = {
  legendas: "Legendas para Instagram", videos: "Ideias para vídeos", nomes: "Nomes para empresas", produtos: "Descrição de produtos", profissionais: "Mensagens profissionais", titulos: "Títulos chamativos", assistente: "Assistente Orivexa", negocios: "Ideias de negócios", roteiros: "Roteiros para vídeos", textos: "Gerador de textos", qrcode: "Gerar QR Code",
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(value));
}

function downloadEvents(events: AnalyticsEvent[]) {
  const blob = new Blob([analyticsCsv(events)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `orivexa-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function normalizeAdsterraStats(payload: unknown): AdsterraStats {
  const source = payload && typeof payload === "object" ? payload as { data?: unknown; rows?: unknown } : {};
  const raw = Array.isArray(source.data) ? source.data : Array.isArray(source.rows) ? source.rows : Array.isArray(payload) ? payload : [payload];
  const totals = raw.reduce<AdsterraStats>((total, item) => {
    if (!item || typeof item !== "object") return total;
    const row = item as Record<string, unknown>;
    const number = (...keys: string[]) => { const key = keys.find((name) => row[name] !== undefined); const value = Number(key ? row[key] : 0); return Number.isFinite(value) ? value : 0; };
    total.impressions += number("impressions", "impression"); total.clicks += number("clicks", "click"); total.revenue += number("revenue", "earnings");
    return total;
  }, { impressions: 0, clicks: 0, ctr: 0, cpm: 0, revenue: 0 });
  return { ...totals, ctr: totals.impressions ? (totals.clicks / totals.impressions) * 100 : 0, cpm: totals.impressions ? (totals.revenue / totals.impressions) * 1000 : 0 };
}

export default function Dashboard() {
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [period, setPeriod] = useState<Period>(30);
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => readAnalyticsEvents());
  const [adsterra, setAdsterra] = useState<AdsterraStats | null>(null);
  const [adsterraStatus, setAdsterraStatus] = useState("carregando");

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      setAdsterraStatus("carregando");
      const session = (await supabase.auth.getSession()).data.session;
      const query = new URLSearchParams({ start_date: new Date(Date.now() - (period - 1) * 86400000).toISOString().slice(0, 10), finish_date: new Date().toISOString().slice(0, 10) });
      const response = await fetch(`/api/adsterra/stats?${query}`, { headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}, credentials: "include" });
      const payload = await response.json().catch(() => ({})) as { data?: unknown; message?: string };
      if (!active) return;
      if (response.ok && payload.data) { setAdsterra(normalizeAdsterraStats(payload.data)); setAdsterraStatus("conectado"); } else { setAdsterra(null); setAdsterraStatus(payload.message || "indisponível"); }
    };
    void load().catch(() => { if (active) { setAdsterra(null); setAdsterraStatus("indisponível"); } });
    return () => { active = false; };
  }, [period, user]);

  const data = useMemo(() => {
    const cutoff = Date.now() - (period - 1) * 24 * 60 * 60 * 1000;
    const filtered = events.filter((event) => Date.parse(event.at) >= cutoff);
    const activity = Array.from({ length: period }, (_, index) => {
      const date = new Date(Date.now() - (period - 1 - index) * 24 * 60 * 60 * 1000);
      const key = date.toLocaleDateString("pt-BR");
      return { label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date), value: filtered.filter((event) => new Date(event.at).toLocaleDateString("pt-BR") === key).length };
    });
    const toolCounts = filtered.filter((event) => event.type === "generation_success").reduce<Record<string, number>>((acc, event) => { if (event.toolId) acc[event.toolId] = (acc[event.toolId] || 0) + 1; return acc; }, {});
    const adCounts = filtered.filter((event) => event.type === "ad_impression").reduce<Record<string, number>>((acc, event) => { const key = event.format || "outro"; acc[key] = (acc[key] || 0) + 1; return acc; }, {});
    return { filtered, activity, sessions: new Set(filtered.map((event) => event.sessionId)).size, toolCounts: Object.entries(toolCounts).sort((a, b) => b[1] - a[1]).slice(0, 5), adCounts, views: filtered.filter((event) => event.type === "page_view").length, generations: filtered.filter((event) => event.type === "generation_success").length, tokens: filtered.reduce((sum, event) => sum + (event.type === "generation_success" ? event.tokens || 0 : 0), 0), credits: filtered.reduce((sum, event) => sum + (event.type === "credit_spend" ? event.credits || 0 : 0), 0), impressions: filtered.filter((event) => event.type === "ad_impression").length, errors: filtered.filter((event) => event.type === "generation_error").length };
  }, [events, period]);

  if (loading || !user) return <main className="dashboard-loading"><Sparkles size={22} /><p>Preparando a central do Orivexa AI...</p></main>;

  return <div className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="workspace-logo" aria-label="Voltar para a home"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link><div className="dashboard-sidebar-intro"><span>CENTRAL DO SITE</span><h1>Orivexa AI, em uma leitura simples.</h1><p>Visão operacional da IA, do tráfego observado e da monetização.</p></div><nav className="dashboard-sidebar-nav"><Link href="/workspace"><ChevronRight size={15} /> Workspace</Link><a className="active" href="#visao-geral"><BarChart3 size={15} /> Dashboard</a></nav><button className="dashboard-logout" onClick={() => void logout()}><LogOut size={15} /> Sair da conta</button></aside><main className="dashboard-main"><header className="dashboard-header"><div><p className="eyebrow">Painel do proprietário</p><h2>Saúde do Orivexa AI</h2><p className="dashboard-subtitle">Uma visão direta do produto, da IA e dos anúncios — sem números inventados.</p></div><div className="dashboard-header-actions"><Link href="/workspace" className="dashboard-back-link"><ExternalLink size={14} /> Voltar ao produto</Link><Button variant="outline" className="dashboard-action" onClick={() => setEvents(readAnalyticsEvents())}><RefreshCw size={15} /> Atualizar</Button><Button className="primary-button dashboard-action" onClick={() => downloadEvents(data.filtered)} disabled={!data.filtered.length}><Download size={15} /> Exportar CSV</Button></div></header><section className="dashboard-notice"><Gauge size={18} /><div><strong>O que já está conectado</strong><p>A telemetria abaixo observa este navegador/dispositivo. Os números do Adsterra, quando disponíveis, vêm separadamente da API oficial e não são estimados.</p></div></section><section className="dashboard-controls" id="visao-geral"><div><span>Período observado</span><div className="dashboard-periods">{([7, 30, 90] as Period[]).map((value) => <button key={value} className={period === value ? "active" : ""} onClick={() => setPeriod(value)}>{value} dias</button>)}</div></div><span className="dashboard-events-count">{formatNumber(data.filtered.length)} eventos observados</span></section><section className="dashboard-metrics"><Metric icon={Users} label="Visitas observadas" value={data.views} note="rotas vistas" tone="blue" /><Metric icon={Sparkles} label="Gerações da IA" value={data.generations} note={data.errors ? `${data.errors} falhas registradas` : "sem falhas registradas"} tone="violet" /><Metric icon={Zap} label="Tokens retornados" value={data.tokens} note={data.tokens ? "retorno real do provedor" : "aguardando geração"} tone="amber" /><Metric icon={Target} label="Créditos tarifados" value={data.credits} note="QR Code e ações tarifadas" tone="green" /><Metric icon={TrendingUp} label="Slots de anúncios" value={data.impressions} note="slots carregados de verdade" tone="cyan" /><Metric icon={Users} label="Sessões observadas" value={data.sessions} note="navegadores identificados" tone="blue" /><Metric icon={AlertTriangle} label="Falhas da IA" value={data.errors} note="erros de geração" tone="violet" /></section><section className="dashboard-grid"><article className="dashboard-panel dashboard-chart-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Movimento do site</p><h3>Atividade por dia</h3></div><LineChart size={19} /></div>{data.filtered.length ? <div className="dashboard-bars" aria-label="Gráfico de atividade por dia">{data.activity.map((item) => <div className="dashboard-bar-item" key={item.label}><div className="dashboard-bar-track"><i style={{ height: `${Math.max(7, data.activity.some((day) => day.value > 0) ? (item.value / Math.max(...data.activity.map((day) => day.value), 1)) * 100 : 7)}%` }} /></div><small>{item.label}</small></div>)}</div> : <EmptyState text="Ainda não há atividade observada neste período." />}</article><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Uso do produto</p><h3>Ferramentas mais acionadas</h3></div><BarChart3 size={19} /></div>{data.toolCounts.length ? <div className="dashboard-ranking">{data.toolCounts.map(([toolId, count], index) => <div className="dashboard-ranking-row" key={toolId}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{toolNames[toolId] || toolId}</strong><i><b style={{ width: `${(count / data.toolCounts[0][1]) * 100}%` }} /></i></div><em>{formatNumber(count)}</em></div>)}</div> : <EmptyState text="Nenhuma ferramenta foi acionada neste dispositivo ainda." />}</article></section><section className="dashboard-grid dashboard-bottom-grid"><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Monetização</p><h3>Anúncios conectados</h3></div><Target size={19} /></div>{Object.keys(data.adCounts).length ? <div className="dashboard-ad-list">{Object.entries(data.adCounts).map(([format, count]) => <div key={format}><span>{format}</span><strong>{formatNumber(count)}</strong></div>)}</div> : <EmptyState text="Nenhum slot de anúncio foi carregado neste dispositivo." />}{adsterra ? <div className="dashboard-adsterra-live"><span>Adsterra · dados reais</span><div><strong>{formatNumber(adsterra.impressions)}</strong><small>impressões</small><strong>{formatNumber(adsterra.clicks)}</strong><small>cliques</small></div><p>CTR {adsterra.ctr.toFixed(2)}% · CPM US$ {adsterra.cpm.toFixed(2)} · Receita US$ {adsterra.revenue.toFixed(2)}</p></div> : <div className="dashboard-unavailable"><span>Adsterra · {adsterraStatus}</span><strong>CTR / CPR indisponível</strong><small>A API ainda não retornou dados para este período. O painel não estima cliques ou receita.</small></div>}</article><article className="dashboard-panel dashboard-data-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Pontos de atenção</p><h3>O que falta conectar</h3></div><Gauge size={19} /></div><ul><li>CTR, CPR, RPM e receita do Adsterra.</li><li>Dados consolidados entre dispositivos e usuários.</li><li>Retenção, conversão e funil de cadastro.</li></ul><p>Próximo passo: conectar uma fonte central de analytics e a API autorizada do provedor de anúncios, preservando a privacidade.</p></article></section></main></div>;
}

function Metric({ icon: Icon, label, value, note, tone }: { icon: typeof Users; label: string; value: number; note: string; tone: string }) {
  return <article className={`dashboard-metric ${tone}`}><span className="dashboard-metric-icon"><Icon size={17} /></span><div><small>{label}</small><strong>{formatNumber(value)}</strong><p>{note}</p></div></article>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="dashboard-empty"><Sparkles size={18} /><p>{text}</p></div>;
}
