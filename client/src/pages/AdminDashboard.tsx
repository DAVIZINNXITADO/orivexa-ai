import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import {
  Activity,
  ArrowLeft,
  Cpu,
  Gauge,
  RefreshCw,
  Settings,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DashboardData = {
  total_users: number;
  page_views_24h: number;
  page_views_7d: number;
  ai_tokens_24h: number;
  ai_tokens_30d: number;
  ai_generations_24h: number;
  active_sessions: number;
  cpu_usage: number;
  cpu_limit: number;
  token_budget: number;
  public_status: string;
  daily_page_views: Array<{ day: string; views: number }>;
  token_usage: Array<{ day: string; tokens: number }>;
  tool_usage: Array<{ name: string; uses: number }>;
  recent_usage: Array<{ id: string; tool: string; tokens: number; created_at: string }>;
};

const emptyDashboard: DashboardData = {
  total_users: 0,
  page_views_24h: 0,
  page_views_7d: 0,
  ai_tokens_24h: 0,
  ai_tokens_30d: 0,
  ai_generations_24h: 0,
  active_sessions: 0,
  cpu_usage: 0,
  cpu_limit: 85,
  token_budget: 100000,
  public_status: "operational",
  daily_page_views: [],
  token_usage: [],
  tool_usage: [],
  recent_usage: [],
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR", { notation: value >= 10000 ? "compact" : "standard" }).format(value);
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tokenBudget, setTokenBudget] = useState("100000");
  const [cpuLimit, setCpuLimit] = useState("85");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setForbidden(false);
    setSetupRequired(false);
    const { data, error } = await supabase.rpc("get_admin_dashboard_metrics");
    if (error) {
      if (error.code === "PGRST202" || error.message.includes("function")) setSetupRequired(true);
      else if (error.code === "42501" || error.message.toLowerCase().includes("admin")) setForbidden(true);
      else setSetupRequired(true);
    } else if (data) {
      const next = data as DashboardData;
      setDashboard(next);
      setTokenBudget(String(next.token_budget));
      setCpuLimit(String(next.cpu_limit));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authLoading && user) void loadDashboard();
  }, [authLoading, user, loadDashboard]);

  const saveConfig = async () => {
    setSaving(true);
    setSaved(false);
    const { error } = await supabase.rpc("save_admin_dashboard_config", {
      p_token_budget: Number(tokenBudget),
      p_cpu_limit: Number(cpuLimit),
    });
    if (!error) setSaved(true);
    setSaving(false);
  };

  if (authLoading) return <main className="admin-shell"><div className="admin-loading">Validando acesso seguro...</div></main>;
  if (!user) return <main className="admin-shell"><div className="admin-loading">Redirecionando para login...</div></main>;
  if (forbidden) return (
    <main className="admin-shell"><div className="admin-denied"><span className="admin-denied-icon"><Gauge size={28} /></span><p className="eyebrow">Acesso restrito</p><h1>Esta área é exclusiva para administradores.</h1><Link href="/" className="button-link secondary-link"><ArrowLeft size={15} /> Voltar ao site</Link></div></main>
  );

  const cpuPercent = Math.min(100, dashboard.cpu_usage || 0);
  const tokenPercent = dashboard.token_budget ? Math.min(100, (dashboard.ai_tokens_30d / dashboard.token_budget) * 100) : 0;
  const chartData = dashboard.daily_page_views.length ? dashboard.daily_page_views : [
    { day: "Seg", views: 0 }, { day: "Ter", views: 0 }, { day: "Qua", views: 0 },
    { day: "Qui", views: 0 }, { day: "Sex", views: 0 }, { day: "Sáb", views: 0 }, { day: "Dom", views: 0 },
  ];
  const tokenData = dashboard.token_usage.length ? dashboard.token_usage : chartData.map((item) => ({ day: item.day, tokens: 0 }));
  const pieColors = ["#287be8", "#735fe4", "#24b987", "#f0a45d", "#d66fa8"];

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link>
        <nav className="admin-nav" aria-label="Painel administrativo">
          <a className="active" href="#visao-geral"><Activity size={17} /> Visão geral</a>
          <a href="#consumo"><Sparkles size={17} /> Consumo de IA</a>
          <a href="#configuracoes"><Settings size={17} /> Configurações</a>
        </nav>
        <div className="admin-sidebar-status"><span className="status-dot" /><div><small>Serviço</small><strong>{dashboard.public_status === "operational" ? "Operacional" : "Em atenção"}</strong></div></div>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div><p className="eyebrow">Painel administrativo</p><h1>Olá, {user.name.split(" ")[0]}.</h1></div>
          <div className="admin-header-actions"><Badge className="admin-live"><span className="status-dot" /> Dados ao vivo</Badge><Button variant="outline" className="admin-refresh" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw size={15} className={loading ? "admin-spin" : ""} /> Atualizar</Button></div>
        </header>

        {setupRequired && (
          <div className="admin-alert">
            <strong>Configuração do Supabase pendente</strong>
            <p>Execute <code>supabase/admin-dashboard.sql</code> no SQL Editor do Supabase e configure <code>SUPABASE_SERVICE_ROLE_KEY</code> como secret do Cloudflare Pages para ativar métricas e consumo real de tokens.</p>
          </div>
        )}

        <section id="visao-geral" className="admin-kpi-grid">
          <article className="admin-kpi"><span className="admin-kpi-icon blue"><Users size={18} /></span><div><p>Usuários</p><strong>{formatNumber(dashboard.total_users)}</strong><small>Total cadastrado</small></div></article>
          <article className="admin-kpi"><span className="admin-kpi-icon violet"><Activity size={18} /></span><div><p>Visualizações</p><strong>{formatNumber(dashboard.page_views_24h)}</strong><small>Últimas 24 horas</small></div></article>
          <article className="admin-kpi"><span className="admin-kpi-icon amber"><Cpu size={18} /></span><div><p>Carga do servidor</p><strong>{cpuPercent}%</strong><small>Limite configurado: {dashboard.cpu_limit}%</small></div></article>
          <article className="admin-kpi"><span className="admin-kpi-icon cyan"><Zap size={18} /></span><div><p>Tokens de IA</p><strong>{formatNumber(dashboard.ai_tokens_24h)}</strong><small>{formatNumber(dashboard.ai_generations_24h)} gerações hoje</small></div></article>
        </section>

        <section className="admin-chart-grid">
          <article className="admin-panel admin-panel-wide">
            <div className="admin-panel-header"><div><p className="eyebrow">Tráfego</p><h2>Visualizações nos últimos 7 dias</h2></div><strong>{formatNumber(dashboard.page_views_7d)}</strong></div>
            <div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}><defs><linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#287be8" stopOpacity={0.28}/><stop offset="95%" stopColor="#287be8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dfe8f5"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill:"#8291a7", fontSize:11 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill:"#8291a7", fontSize:11 }}/><Tooltip/><Area type="monotone" dataKey="views" stroke="#287be8" strokeWidth={2.5} fill="url(#viewsFill)"/></AreaChart></ResponsiveContainer></div>
          </article>

          <article className="admin-panel">
            <div className="admin-panel-header"><div><p className="eyebrow">Infraestrutura</p><h2>Uso de recursos</h2></div></div>
            <div className="admin-gauge">
              <div className="admin-gauge-ring" style={{ "--gauge": `${cpuPercent * 3.6}deg` } as CSSProperties}><div><strong>{cpuPercent}%</strong><span>CPU</span></div></div>
              <div className="admin-gauge-list"><div><span>Carga atual</span><strong>{cpuPercent}%</strong></div><div><span>Limite de alerta</span><strong>{dashboard.cpu_limit}%</strong></div><div><span>Estado</span><strong className={cpuPercent >= dashboard.cpu_limit ? "admin-danger" : "admin-ok"}>{cpuPercent >= dashboard.cpu_limit ? "Atendimento" : "Saudável"}</strong></div></div>
            </div>
          </article>
        </section>

        <section id="consumo" className="admin-chart-grid admin-chart-grid-bottom">
          <article className="admin-panel">
            <div className="admin-panel-header"><div><p className="eyebrow">Inteligência artificial</p><h2>Tokens consumidos</h2></div><strong>{formatNumber(dashboard.ai_tokens_30d)}</strong></div>
            <div className="admin-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={tokenData} margin={{ top: 12, right: 8, left: -22, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dfe8f5"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill:"#8291a7", fontSize:11 }}/><YAxis axisLine={false} tickLine={false} tick={{ fill:"#8291a7", fontSize:11 }}/><Tooltip/><Bar dataKey="tokens" fill="#735fe4" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div>
          </article>

          <article className="admin-panel">
            <div className="admin-panel-header"><div><p className="eyebrow">Ferramentas</p><h2>Distribuição de uso</h2></div></div>
            {dashboard.tool_usage.length ? <div className="admin-pie-layout"><div className="admin-pie"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={dashboard.tool_usage} dataKey="uses" nameKey="name" innerRadius={44} outerRadius={68} paddingAngle={3}>{dashboard.tool_usage.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div><div className="admin-pie-legend">{dashboard.tool_usage.slice(0,5).map((item,index)=><div key={item.name}><span style={{ background: pieColors[index % pieColors.length] }}/><p>{item.name}</p><strong>{item.uses}</strong></div>)}</div></div> : <div className="admin-empty-chart">Nenhum uso registrado ainda</div>}
          </article>

          <article className="admin-panel admin-budget" id="configuracoes">
            <div className="admin-panel-header"><div><p className="eyebrow">Limites</p><h2>Configurações</h2></div><Settings size={18} /></div>
            <label>Orçamento mensal de tokens<div><input type="number" min="1" value={tokenBudget} onChange={(event)=>setTokenBudget(event.target.value)} /></div></label>
            <div className="admin-budget-bar"><span style={{ width: `${tokenPercent}%` }}/></div><p className="admin-budget-caption">{formatNumber(dashboard.ai_tokens_30d)} de {formatNumber(dashboard.token_budget)} tokens</p>
            <label>Alerta de CPU (%)<div><input type="number" min="1" max="100" value={cpuLimit} onChange={(event)=>setCpuLimit(event.target.value)} /></div></label>
            <Button className="primary-button admin-save" onClick={() => void saveConfig()} disabled={saving}>{saving ? "Salvando..." : saved ? "Configuração salva" : "Salvar configurações"}</Button>
          </article>
        </section>

        <section className="admin-panel admin-recent">
          <div className="admin-panel-header"><div><p className="eyebrow">Atividade</p><h2>Últimas gerações de IA</h2></div></div>
          {dashboard.recent_usage.length ? <div className="admin-table"><div className="admin-table-head"><span>Ferramenta</span><span>Tokens</span><span>Data</span></div>{dashboard.recent_usage.map((item)=><div className="admin-table-row" key={item.id}><span>{item.tool}</span><strong>{formatNumber(item.tokens)}</strong><time>{new Date(item.created_at).toLocaleString("pt-BR")}</time></div>)}</div> : <div className="admin-empty-chart">Nenhuma geração registrada ainda</div>}
        </section>
      </section>
    </main>
  );
}
