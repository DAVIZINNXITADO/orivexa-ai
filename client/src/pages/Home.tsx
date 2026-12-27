import { AdSlot } from "@/components/AdSlot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  Check,
  Copy,
  Feather,
  FileText,
  Flag,
  Grid2X2,
  Lightbulb,
  Loader2,
  Menu,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

type Tool = {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: typeof Sparkles;
  accent: string;
  fields: string[];
};

const tools: Tool[] = [
  { id: "legendas", name: "Legendas para Instagram", description: "Transforme uma ideia em uma legenda com a sua voz.", category: "Conteúdo", icon: Feather, accent: "violet", fields: ["Sobre o que é o post?", "Tom da legenda"] },
  { id: "videos", name: "Ideias para vídeos", description: "Destrave pautas, ganchos e formatos para o seu próximo vídeo.", category: "Conteúdo", icon: WandSparkles, accent: "blue", fields: ["Nicho ou tema", "Onde você vai publicar?"] },
  { id: "nomes", name: "Nomes para empresas", description: "Explore nomes memoráveis para marcas que ainda estão nascendo.", category: "Negócios", icon: Target, accent: "pink", fields: ["O que a empresa faz?", "Personalidade da marca"] },
  { id: "produtos", name: "Descrição de produtos", description: "Apresente benefícios com clareza para vender melhor.", category: "Negócios", icon: FileText, accent: "cyan", fields: ["Nome e detalhes do produto", "Perfil do cliente"] },
  { id: "profissionais", name: "Mensagens profissionais", description: "Escreva com firmeza, contexto e cuidado em poucos minutos.", category: "Produtividade", icon: MessageSquareText, accent: "amber", fields: ["Qual é a situação?", "Para quem você vai enviar?"] },
  { id: "textos", name: "Gerador de textos", description: "Comece rascunhos, posts e textos do zero com mais direção.", category: "Conteúdo", icon: FileText, accent: "violet", fields: ["O que você quer escrever?", "Tamanho aproximado"] },
  { id: "titulos", name: "Títulos chamativos", description: "Encontre ângulos que fazem a pessoa querer continuar lendo.", category: "Conteúdo", icon: Zap, accent: "blue", fields: ["Tema ou promessa", "Formato do conteúdo"] },
  { id: "assistente", name: "Assistente Prontiva", description: "Converse para organizar ideias, tarefas e próximos passos.", category: "Produtividade", icon: Sparkles, accent: "pink", fields: ["O que você quer resolver hoje?"] },
  { id: "negocios", name: "Ideias de negócios", description: "Cruze seus interesses com problemas reais que merecem solução.", category: "Negócios", icon: Lightbulb, accent: "amber", fields: ["Seus interesses ou habilidades", "Quanto tempo você tem?"] },
  { id: "roteiros", name: "Roteiros para vídeos", description: "Estruture começo, meio e fim para gravar com confiança.", category: "Conteúdo", icon: FileText, accent: "cyan", fields: ["Tema do vídeo", "Duração desejada"] },
];

const categories = ["Tudo", "Conteúdo", "Negócios", "Produtividade"];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Prontiva AI, início">
      <span className="brand-mark"><Sparkles size={17} strokeWidth={2.6} /></span>
      {!compact && <span className="brand-wordmark">prontiva<span>.ai</span></span>}
    </Link>
  );
}

function ToolCard({ tool, onSelect }: { tool: Tool; onSelect: (tool: Tool) => void }) {
  const Icon = tool.icon;
  return (
    <Card className="tool-card group py-0">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-8 flex items-start justify-between">
          <span className={`tool-icon ${tool.accent}`}><Icon size={20} strokeWidth={1.8} /></span>
          <Badge variant="outline" className="status-badge"><span className="status-dot" /> IA disponível</Badge>
        </div>
        <div className="mt-auto">
          <p className="tool-category">{tool.category}</p>
          <h3 className="tool-title">{tool.name}</h3>
          <p className="tool-description">{tool.description}</p>
          <Button variant="ghost" className="tool-link" onClick={() => onSelect(tool)}>
            Explorar ferramenta <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function GenerationPanel({ tool, onClose }: { tool: Tool; onClose: () => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState("");
  const { user } = useAuth();
  const generation = trpc.tools.generate.useMutation({ onSuccess: (data) => setResult(data.text) });
  const Icon = tool.icon;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      window.location.href = "/conta";
      return;
    }
    const [prompt, ...contextParts] = tool.fields.map((field) => values[field] ?? "");
    await generation.mutateAsync({ toolId: tool.id, prompt, context: contextParts.filter(Boolean).join("\n") });
  };

  const copyResult = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    toast.success("Resultado copiado");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/35 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={tool.name}>
      <div className="generation-panel w-full max-w-xl rounded-t-3xl p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3"><span className="tool-icon violet"><Icon size={20} /></span><div><p className="eyebrow">{tool.category}</p><h2 className="mt-1 text-xl font-semibold text-slate-950">{tool.name}</h2></div></div>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:bg-slate-100 hover:text-slate-900" onClick={onClose} aria-label="Fechar"><X size={18} /></Button>
        </div>
        {result ? (
          <div className="result-box">
            <div className="mb-4 flex items-center justify-between"><div className="result-icon"><Sparkles size={19} /></div><Button variant="ghost" size="icon" className="text-slate-400 hover:bg-white hover:text-slate-900" onClick={copyResult} aria-label="Copiar resultado"><Copy size={17} /></Button></div>
            <h3 className="mb-3 font-semibold text-slate-950">Seu resultado</h3>
            <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">{result}</div>
            <div className="mt-6 flex gap-3"><Button variant="outline" className="outline-button" onClick={() => setResult("")}>Gerar novamente</Button><Button variant="ghost" className="text-slate-500 hover:bg-white hover:text-slate-900" onClick={onClose}>Fechar</Button></div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="mb-6 text-sm leading-6 text-slate-500">Conte um pouco do que você precisa. A Prontiva usa seu contexto para preparar uma resposta editável.</p>
            <div className="space-y-4">{tool.fields.map((field, index) => <label key={field} className="block text-sm font-medium text-slate-700">{field}{index === 0 ? <textarea required rows={3} value={values[field] ?? ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder="Escreva com suas palavras..." className="form-control mt-2 w-full resize-none px-4 py-3" /> : <Input value={values[field] ?? ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder="Digite aqui" className="form-control mt-2 h-11" />}</label>)}</div>
            {generation.error && <p className="error-box mt-4">{generation.error.message}</p>}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="ghost" className="text-slate-500 hover:bg-slate-100 hover:text-slate-900" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={generation.isPending} className="primary-button h-11 px-6">{generation.isPending ? <><Loader2 size={16} className="animate-spin" /> Gerando...</> : <><WandSparkles size={16} /> Gerar com IA</>}</Button></div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tudo");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const filteredTools = useMemo(() => tools.filter((tool) => {
    const matchesCategory = category === "Tudo" || tool.category === category;
    const needle = query.toLocaleLowerCase("pt-BR");
    return matchesCategory && (!needle || `${tool.name} ${tool.description}`.toLocaleLowerCase("pt-BR").includes(needle));
  }), [category, query]);

  return (
    <div id="top" className="site-shell">
      <header className="site-header">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8"><Logo /><nav className="hidden items-center gap-8 text-sm text-slate-500 md:flex" aria-label="Navegação principal"><a href="#ferramentas">Ferramentas</a><a href="#como-funciona">Como funciona</a><a href="#planos">Planos</a></nav><div className="hidden items-center gap-3 md:flex">{user ? <Link href="/conta" className="header-user">Olá, {user.name?.split(" ")[0] ?? "criador"}</Link> : <Link href="/conta" className="header-login">Entrar</Link>}<Link href="/conta" className="button-link primary-link header-cta">Criar conta <ArrowRight size={15} /></Link></div><Button variant="ghost" size="icon" className="text-slate-600 md:hidden" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu"><Menu size={21} /></Button></div>
        {mobileMenu && <div className="mobile-menu md:hidden"><a href="#ferramentas" onClick={() => setMobileMenu(false)}>Ferramentas</a><a href="#como-funciona" onClick={() => setMobileMenu(false)}>Como funciona</a><a href="#planos" onClick={() => setMobileMenu(false)}>Planos</a><Link href="/conta" className="button-link primary-link" onClick={() => setMobileMenu(false)}>Entrar na Prontiva</Link></div>}
      </header>

      <main>
        <section className="hero-grid relative isolate"><div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" /><div className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 lg:px-8 lg:pb-24 lg:pt-24"><div className="hero-layout"><div className="max-w-3xl"><Badge className="hero-badge"><Sparkles size={13} /> Inteligência que acompanha o seu ritmo</Badge><h1>Da ideia ao próximo passo, <span className="aurora-text">mais rápido.</span></h1><p className="hero-copy">Ferramentas de IA práticas para criar conteúdo, organizar pensamentos e tirar projetos do papel — tudo em um só lugar.</p><div className="hero-actions"><Link href="/conta" className="button-link primary-link">Começar agora <ArrowRight size={16} /></Link><a href="#ferramentas" className="button-link secondary-link">Ver ferramentas</a></div></div><div className="hero-signal"><span className="signal-line" /><div><span className="signal-label">PRONTIVA / AI WORKSPACE</span><strong>Ideias em movimento.</strong><p>Uma central brasileira para transformar intenção em entregas.</p></div></div></div><div className="mt-12 max-w-2xl"><label className="sr-only" htmlFor="tool-search">Busque uma ferramenta</label><div className="search-box"><Search className="text-blue-500" size={19} /><Input id="tool-search" value={query} onChange={(e) => { setQuery(e.target.value); document.getElementById("ferramentas")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} placeholder="O que você quer criar hoje?" className="search-input" /><Button className="primary-button search-button">Buscar</Button></div><p className="search-note"><span className="status-dot" /> 10 ferramentas prontas para você explorar</p></div><div className="hero-trust"><span><ShieldCheck size={15} /> Sem cartão para começar</span><span><Zap size={15} /> Feito para o Brasil</span><span><Flag size={15} /> Português desde o primeiro clique</span></div></div></section>

        <div className="ad-band"><AdSlot format="banner-wide" /></div>

        <section id="ferramentas" className="section-light scroll-mt-20"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="section-heading"><div><p className="eyebrow">Seu espaço de criação</p><h2 className="section-title">Uma ferramenta para cada próximo passo.</h2></div><p className="section-note">Escolha uma trilha, encontre seu ponto de partida e avance sem complicar.</p></div><div className="category-tabs" role="tablist" aria-label="Categorias de ferramentas">{categories.map((item) => <button key={item} role="tab" aria-selected={category === item} onClick={() => setCategory(item)} className={category === item ? "active" : ""}>{item}</button>)}</div>{filteredTools.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filteredTools.map((tool) => <ToolCard key={tool.id} tool={tool} onSelect={setSelectedTool} />)}</div> : <div className="empty-state"><p>Não encontramos essa ferramenta ainda.</p><span>Tente outro termo ou escolha uma categoria diferente.</span></div>}<div className="mobile-ad-wrap"><AdSlot format="banner-mobile" /></div></div></section>

        <section id="como-funciona" className="section-white"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="section-heading single"><div><p className="eyebrow">Menos fricção, mais fluxo</p><h2 className="section-title">Você traz a intenção. A Prontiva organiza o caminho.</h2></div></div><div className="process-grid">{[{ n: "01", title: "Escolha seu ponto de partida", text: "Encontre a ferramenta certa para o momento em que você está — sem precisar entender de prompt.", icon: Grid2X2 }, { n: "02", title: "Dê o contexto do seu jeito", text: "Conte o que você precisa em linguagem natural. Os formulários foram pensados para serem simples.", icon: MessageSquareText }, { n: "03", title: "Refine até ficar pronto", text: "Copie o resultado e ajuste o que quiser. Seu processo não precisa recomeçar do zero.", icon: Check }].map(({ n, title, text, icon: Icon }) => <div key={n} className="process-item"><span>{n}</span><Icon className="process-icon" size={22} strokeWidth={1.5} /><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>

        <section id="planos" className="section-light"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="section-heading"><div><p className="eyebrow">Comece no seu ritmo</p><h2 className="section-title">Clareza para escolher. Espaço para crescer.</h2></div><p className="section-note">Os planos estão prontos para receber limites configuráveis. Pagamentos entram somente depois da sua aprovação.</p></div><div className="plans-grid">{[{ name: "Gratuito", note: "Para experimentar sem pressão", price: "R$ 0", features: ["Acesso às ferramentas básicas", "Limite inicial de gerações", "Histórico limitado", "Espaços de anúncio leves"], action: "Começar grátis" }, { name: "Pro", note: "Para criar com consistência", price: "Em breve", features: ["Mais gerações por mês", "Histórico completo", "Ferramentas avançadas", "Experiência sem anúncios"], action: "Entrar na lista", featured: true }, { name: "Premium", note: "Para quem quer ir mais longe", price: "Em breve", features: ["Maior limite de utilização", "Acesso prioritário", "Recursos exclusivos", "Histórico completo"], action: "Entrar na lista" }].map((plan) => <Card key={plan.name} className={`plan-card ${plan.featured ? "featured" : ""}`}><CardContent className="p-7"><div className="flex items-start justify-between"><div><h3>{plan.name}</h3><p>{plan.note}</p></div>{plan.featured && <Badge className="featured-badge">Mais escolhido</Badge>}</div><strong className="plan-price">{plan.price}{plan.price === "R$ 0" && <span> para sempre</span>}</strong><div className="plan-rule" /><ul>{plan.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}</ul><Button variant={plan.featured ? "default" : "outline"} className={plan.featured ? "primary-button mt-8 h-11 w-full" : "outline-button mt-8 h-11 w-full"} onClick={() => plan.name === "Gratuito" ? startLogin() : toast("Lista de espera em preparação", { description: "Os pagamentos só serão ativados após a aprovação do proprietário." })}>{plan.action} <ArrowRight size={15} /></Button></CardContent></Card>)}</div></div></section>

        <section className="cta-section"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="cta-panel"><div><p className="eyebrow">Seu próximo projeto começa aqui</p><h2>Uma boa ideia não precisa esperar a hora perfeita.</h2><p>Crie sua conta para desbloquear as gerações de IA e acompanhar seu processo na Prontiva.</p></div><Link href="/conta" className="button-link primary-link">Criar minha conta <ArrowRight size={16} /></Link></div><AdSlot format="widget" className="cta-ad" /></div></section>
      </main>

      <footer className="site-footer"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 sm:flex-row sm:items-center lg:px-8"><Logo compact /><p>© 2026 Prontiva AI. Feito para transformar intenção em movimento.</p><div className="flex gap-5"><a href="#top">Privacidade</a><a href="#top">Termos</a><Link href="/conta">Minha conta</Link></div></div></footer>
      {selectedTool && <GenerationPanel tool={selectedTool} onClose={() => setSelectedTool(null)} />}
    </div>
  );
}
