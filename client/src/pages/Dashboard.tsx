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

  return <div className="dashboard-shell"><aside className="dashboard-sidebar"><Link href="/" className="workspace-logo" aria-label="Voltar para a home"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link><div className="dashboard-sidebar-intro"><span>ORIVEXA INSIGHTS</span><h1>Entenda o que está acontecendo.</h1><p>Leituras honestas do uso neste navegador, sem números inventados.</p></div><nav className="dashboard-sidebar-nav"><Link href="/workspace"><ChevronRight size={15} /> Workspace</Link><a className="active" href="#visao-geral"><BarChart3 size={15} /> Dashboard</a></nav><button className="dashboard-logout" onClick={() => void logout()}><LogOut size={15} /> Sair da conta</button></aside><main className="dashboard-main"><header className="dashboard-header"><div><p className="eyebrow">Analytics privado</p><h2>Visão geral</h2><p className="dashboard-subtitle">Acompanhe atividade, consumo e anúncios com dados coletados localmente.</p></div><div className="dashboard-header-actions"><Link href="/workspace" className="dashboard-back-link"><ExternalLink size={14} /> Abrir workspace</Link><Button variant="outline" className="dashboard-action" onClick={() => setEvents(readAnalyticsEvents())}><RefreshCw size={15} /> Atualizar</Button><Button className="primary-button dashboard-action" onClick={() => downloadEvents(data.filtered)} disabled={!data.filtered.length}><Download size={15} /> Exportar CSV</Button></div></header><section className="dashboard-notice"><Gauge size={18} /><div><strong>Fonte dos dados: este navegador e dispositivo</strong><p>As métricas abaixo vêm de eventos reais registrados localmente. CTR/CPR e receita dependem de uma API do provedor de anúncios e permanecem indisponíveis até essa integração.</p></div></section><section className="dashboard-controls" id="visao-geral"><div><span>Janela de análise</span><div className="dashboard-periods">{([7, 30, 90] as Period[]).map((value) => <button key={value} className={period === value ? "active" : ""} onClick={() => setPeriod(value)}>{value} dias</button>)}</div></div><span className="dashboard-events-count">{formatNumber(data.filtered.length)} eventos no período</span></section><section className="dashboard-metrics"><Metric icon={Users} label="Page views" value={data.views} note="rotas vistas" tone="blue" /><Metric icon={Sparkles} label="Gerações concluídas" value={data.generations} note={data.errors ? `${data.errors} falhas registradas` : "sem falhas registradas"} tone="violet" /><Metric icon={Zap} label="Tokens gastos" value={data.tokens} note={data.tokens ? "retorno real do provedor" : "aguardando geração"} tone="amber" /><Metric icon={Target} label="Créditos consumidos" value={data.credits} note="QR Code e ações tarifadas" tone="green" /><Metric icon={TrendingUp} label="Impressões de ads" value={data.impressions} note="slots carregados de verdade" tone="cyan" /></section><section className="dashboard-grid"><article className="dashboard-panel dashboard-chart-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Ritmo do produto</p><h3>Atividade por dia</h3></div><LineChart size={19} /></div>{data.filtered.length ? <div className="dashboard-bars" aria-label="Gráfico de atividade por dia">{data.activity.map((item) => <div className="dashboard-bar-item" key={item.label}><div className="dashboard-bar-track"><i style={{ height: `${Math.max(7, data.activity.some((day) => day.value > 0) ? (item.value / Math.max(...data.activity.map((day) => day.value), 1)) * 100 : 7)}%` }} /></div><small>{item.label}</small></div>)}</div> : <EmptyState text="Ainda não há atividade suficiente para desenhar este gráfico." />}</article><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Adoção</p><h3>Ferramentas mais usadas</h3></div><BarChart3 size={19} /></div>{data.toolCounts.length ? <div className="dashboard-ranking">{data.toolCounts.map(([toolId, count], index) => <div className="dashboard-ranking-row" key={toolId}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{toolNames[toolId] || toolId}</strong><i><b style={{ width: `${(count / data.toolCounts[0][1]) * 100}%` }} /></i></div><em>{formatNumber(count)}</em></div>)}</div> : <EmptyState text="Abra uma ferramenta para começar a formar este ranking." />}</article></section><section className="dashboard-grid dashboard-bottom-grid"><article className="dashboard-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Monetização</p><h3>Resumo dos anúncios</h3></div><Target size={19} /></div>{Object.keys(data.adCounts).length ? <div className="dashboard-ad-list">{Object.entries(data.adCounts).map(([format, count]) => <div key={format}><span>{format}</span><strong>{formatNumber(count)}</strong></div>)}</div> : <EmptyState text="Nenhum slot de anúncio carregado neste período." />}<div className="dashboard-unavailable"><span>CTR / CPR</span><strong>Indisponível</strong><small>O provedor não expõe cliques e receita ao site. Não estimamos esse número.</small></div></article><article className="dashboard-panel dashboard-data-panel"><div className="dashboard-panel-heading"><div><p className="eyebrow">Próxima etapa</p><h3>O que estes dados ainda não mostram</h3></div><Gauge size={19} /></div><ul><li>CTR, CPR, RPM e receita do Adsterra.</li><li>Dados consolidados entre dispositivos e usuários.</li><li>Retenção, conversão e funil de cadastro.</li></ul><p>Para isso, a próxima evolução é conectar um banco de telemetria e a API autorizada do provedor, preservando a privacidade.</p></article></section></main></div>;
}

function Metric({ icon: Icon, label, value, note, tone }: { icon: typeof Users; label: string; value: number; note: string; tone: string }) {
  return <article className={`dashboard-metric ${tone}`}><span className="dashboard-metric-icon"><Icon size={17} /></span><div><small>{label}</small><strong>{formatNumber(value)}</strong><p>{note}</p></div></article>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="dashboard-empty"><Sparkles size={18} /><p>{text}</p></div>;
}
