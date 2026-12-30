import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { analyticsCsv, readAnalyticsEvents, type AnalyticsEvent } from "@/lib/analytics";
import { BarChart3, ChevronRight, Download, ExternalLink, Gauge, LineChart, LogOut, RefreshCw, Sparkles, Target, TrendingUp, Users, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";

type Period = 7 | 30 | 90;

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

export default function Dashboard() {
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [period, setPeriod] = useState<Period>(30);
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => readAnalyticsEvents());

  const data = useMemo(() => {
    const cutoff = Date.now() - (period - 1) * 24 * 60 * 60 * 1000;
    const filtered = events.filter((event) => Date.parse(event.at) >= cutoff);
    const activity = Array.from({ length: period }, (_, index) => {
      const date = new Date(Date.now() - (period - 1 - index) * 24 * 60 * 60 * 1000);
      const key = date.toLocaleDateString("pt-BR");
      return { label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(date), value: filtered.filter((event) => new Date(event.at).toLocaleDateString("pt-BR") === key).length };
    });
    const toolCounts = filtered.filter((event) => event.type === "generation_success" || event.type === "tool_open").reduce<Record<string, number>>((acc, event) => { if (event.toolId) acc[event.toolId] = (acc[event.toolId] || 0) + 1; return acc; }, {});
    const adCounts = filtered.filter((event) => event.type === "ad_impression").reduce<Record<string, number>>((acc, event) => { const key = event.format || "outro"; acc[key] = (acc[key] || 0) + 1; return acc; }, {});
    return { filtered, activity, toolCounts: Object.entries(toolCounts).sort((a, b) => b[1] - a[1]).slice(0, 5), adCounts, views: filtered.filter((event) => event.type === "page_view").length, generations: filtered.filter((event) => event.type === "generation_success").length, tokens: filtered.reduce((sum, event) => sum + (event.type === "generation_success" ? event.tokens || 0 : 0), 0), credits: filtered.reduce((sum, event) => sum + (event.type === "credit_spend" ? event.credits || 0 : 0), 0), impressions: filtered.filter((event) => event.type === "ad_impression").length, errors: filtered.filter((event) => event.type === "generation_error").length };
  }, [events, period]);

  if (loading || !user) return <main className="dashboard-loading"><Sparkles size={22} /><p>Preparando seu analytics...</p></main>;

  return <div className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="workspace-logo" aria-label="Voltar para a home"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link><div className="dashboard-sidebar-intro"><span>CENTRAL DO SITE</span><h1>Orivexa AI, em uma leitura simples.</h1><p>Visão operacional da IA, do tráfego observado e da monetização.</p></div><nav className="dashboard-sidebar-nav"><Link href="/workspace"><ChevronRight size={15} /> Workspace</Link><a className="active" href="#visao-geral"><BarChart3 size={15} /> Dashboard</a></nav><button className="dashboard-logout" onClick={() => void logout()}><LogOut size={15} /> Sair da conta</button></aside><main className="dashboard-main"><header className="dashboard-header"><div><p className="eyebrow">Painel do proprietário</p><h2>Saúde do Orivexa AI</h2><p className="dashboard-subtitle">Uma visão direta do produto, da IA e dos anúncios — sem números inventados.</p></div><div className="dashboard-header-actions"><Link href="/workspace" className="dashboard-back-link"><ExternalLink size={14} /> Voltar ao produto</Link><Button variant="outline" className="dashboard-action" onClick={() => setEvents(readAnalyticsEvents())}><RefreshCw size={15} /> Atualizar</Button><Button className="primary-button dashboard-action" onClick={() => downloadEvents(data.filtered)} disabled={!data.filtered.length}><Download size={15} /> Exportar CSV</Button></div></header><section className="dashboard-notice"><Gauge size={18} /><div><strong>O que já está conectado</strong><p>A telemetria atual observa este navegador/dispositivo. O site ainda não tem uma base central de analytics nem uma API de cliques/receita do provedor, então esses pontos ficam marcados como indisponíveis.</p></div></section><section className="dashboard-controls" id="visao-geral"><div><span>Período observado</span><div className="dashboard-periods">{([7, 30, 90] as Period[]).map((value) => <button key={value} className={period === value ? "active" : ""} onClick={() => setPeriod(value)}>{value} dias</button>)}</div></div><span className="dashboard-events-count">{formatNumber(data.filtered.length)} eventos observados</span></section><section className="dashboard-metrics"><Metric icon={Users} label="Visitas observadas" value={data.views} note="rotas vistas" tone="blue" /><Metric icon={Sparkles} label="Gerações da IA" value={data.generations} note={data.errors ? `${data.errors} falhas registradas` : "sem falhas registradas"} tone="violet" /><Metric icon={Zap} label="Tokens retornados" value={data.tokens} note={data.tokens ? "retorno real do provedor" : "aguardando geração"} tone="amber" /><Metric icon={Target} label="Créditos tarifados" value={data.credits} note="QR Code e ações tarifadas" tone="green" /><Metric icon={TrendingUp} label="Slots de anúncios" value={data.impressions} note="slots carregados de verdade" tone="cyan" /></section><section className="dashboard-grid"><article className="dashboard-panel dashboard-chart-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Movimento do site</p><h3>Atividade por dia</h3></div><LineChart size={19} /></div>{data.filtered.length ? <div className="dashboard-bars" aria-label="Gráfico de atividade por dia">{data.activity.map((item) => <div className="dashboard-bar-item" key={item.label}><div className="dashboard-bar-track"><i style={{ height: `${Math.max(7, data.activity.some((day) => day.value > 0) ? (item.value / Math.max(...data.activity.map((day) => day.value), 1)) * 100 : 7)}%` }} /></div><small>{item.label}</small></div>)}</div> : <EmptyState text="Ainda não há atividade observada neste período." />}</article><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Uso do produto</p><h3>Ferramentas mais acionadas</h3></div><BarChart3 size={19} /></div>{data.toolCounts.length ? <div className="dashboard-ranking">{data.toolCounts.map(([toolId, count], index) => <div className="dashboard-ranking-row" key={toolId}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{toolNames[toolId] || toolId}</strong><i><b style={{ width: `${(count / data.toolCounts[0][1]) * 100}%` }} /></i></div><em>{formatNumber(count)}</em></div>)}</div> : <EmptyState text="Nenhuma ferramenta foi acionada neste dispositivo ainda." />}</article></section><section className="dashboard-grid dashboard-bottom-grid"><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Monetização</p><h3>Anúncios conectados</h3></div><Target size={19} /></div>{Object.keys(data.adCounts).length ? <div className="dashboard-ad-list">{Object.entries(data.adCounts).map(([format, count]) => <div key={format}><span>{format}</span><strong>{formatNumber(count)}</strong></div>)}</div> : <EmptyState text="Nenhum slot de anúncio foi carregado neste dispositivo." />}<div className="dashboard-unavailable"><span>CTR / CPR</span><strong>Indisponível</strong><small>O provedor não expõe cliques e receita ao site. Não estimamos esse número.</small></div></article><article className="dashboard-panel dashboard-data-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Pontos de atenção</p><h3>O que falta conectar</h3></div><Gauge size={19} /></div><ul><li>CTR, CPR, RPM e receita do Adsterra.</li><li>Dados consolidados entre dispositivos e usuários.</li><li>Retenção, conversão e funil de cadastro.</li></ul><p>Próximo passo: conectar uma fonte central de analytics e a API autorizada do provedor de anúncios, preservando a privacidade.</p></article></section></main></div>;
}

function Metric({ icon: Icon, label, value, note, tone }: { icon: typeof Users; label: string; value: number; note: string; tone: string }) {
  return <article className={`dashboard-metric ${tone}`}><span className="dashboard-metric-icon"><Icon size={17} /></span><div><small>{label}</small><strong>{formatNumber(value)}</strong><p>{note}</p></div></article>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="dashboard-empty"><Sparkles size={18} /><p>{text}</p></div>;
}
