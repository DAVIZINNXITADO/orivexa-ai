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
    <a href="#top" className="flex items-center gap-2.5" aria-label="Prontiva AI, início">
      <span className="brand-mark"><Sparkles size={17} strokeWidth={2.6} /></span>
      {!compact && <span className="text-[17px] font-semibold tracking-[-0.04em] text-white">prontiva<span className="text-violet-300">.</span>ai</span>}
    </a>
  );
}

function ToolCard({ tool, onSelect }: { tool: Tool; onSelect: (tool: Tool) => void }) {
  const Icon = tool.icon;
  return (
    <Card className="tool-card group border-white/[0.08] bg-white/[0.035] py-0 shadow-none">
      <CardContent className="flex h-full flex-col p-5">
        <div className="mb-8 flex items-start justify-between">
          <span className={`tool-icon ${tool.accent}`}><Icon size={20} strokeWidth={1.8} /></span>
          <Badge variant="outline" className="border-emerald-400/20 bg-emerald-400/[0.06] text-[10px] font-medium text-emerald-300">IA disponível</Badge>
        </div>
        <div className="mt-auto">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">{tool.category}</p>
          <h3 className="mb-2 text-[17px] font-semibold tracking-[-0.03em] text-white">{tool.name}</h3>
          <p className="min-h-[42px] text-sm leading-6 text-slate-400">{tool.description}</p>
          <Button variant="ghost" className="mt-5 h-auto px-0 text-sm font-semibold text-violet-300 hover:bg-transparent hover:text-violet-200" onClick={() => onSelect(tool)}>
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
  const generation = trpc.tools.generate.useMutation({
    onSuccess: (data) => setResult(data.text),
  });
  const Icon = tool.icon;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      startLogin();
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={tool.name}>
      <div className="w-full max-w-xl rounded-t-3xl border border-white/10 bg-[#11121d] p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="tool-icon violet"><Icon size={20} /></span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300">{tool.category}</p>
              <h2 className="mt-1 text-xl font-semibold text-white">{tool.name}</h2>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:bg-white/10 hover:text-white" onClick={onClose} aria-label="Fechar"><X size={18} /></Button>
        </div>
        {result ? (
          <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] p-6">
            <div className="mb-4 flex items-center justify-between"><div className="flex size-10 items-center justify-center rounded-full bg-violet-400/15 text-violet-300"><Sparkles size={19} /></div><Button variant="ghost" size="icon" className="text-slate-400 hover:bg-white/10 hover:text-white" onClick={copyResult} aria-label="Copiar resultado"><Copy size={17} /></Button></div>
            <h3 className="mb-3 font-semibold text-white">Seu resultado</h3>
            <div className="whitespace-pre-wrap text-sm leading-7 text-slate-300">{result}</div>
            <div className="mt-6 flex gap-3"><Button variant="outline" className="border-white/10 text-slate-200 hover:bg-white/10" onClick={() => setResult("")}>Gerar novamente</Button><Button variant="ghost" className="text-slate-400 hover:bg-white/10 hover:text-white" onClick={onClose}>Fechar</Button></div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p className="mb-6 text-sm leading-6 text-slate-400">Conte um pouco do que você precisa. A Prontiva usa seu contexto para preparar uma resposta editável.</p>
            <div className="space-y-4">
              {tool.fields.map((field, index) => (
                <label key={field} className="block text-sm font-medium text-slate-300">
                  {field}
                  {index === 0 ? <textarea required rows={3} value={values[field] ?? ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder="Escreva com suas palavras..." className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/60 focus:ring-2 focus:ring-violet-400/10" /> : <Input value={values[field] ?? ""} onChange={(e) => setValues({ ...values, [field]: e.target.value })} placeholder="Digite aqui" className="mt-2 h-11 border-white/10 bg-white/[0.04] text-white placeholder:text-slate-600" />}
                </label>
              ))}
            </div>
            {generation.error && <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-4 py-3 text-sm text-red-200">{generation.error.message}</p>}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" className="text-slate-400 hover:bg-white/10 hover:text-white" onClick={onClose}>Cancelar</Button>
              <Button type="submit" disabled={generation.isPending} className="h-11 bg-violet-500 px-6 font-semibold text-white shadow-[0_0_28px_rgba(139,92,246,0.25)] hover:bg-violet-400">{generation.isPending ? <><Loader2 size={16} className="animate-spin" /> Gerando...</> : <><WandSparkles size={16} /> Gerar com IA</>}</Button>
            </div>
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
    <div id="top" className="min-h-screen overflow-hidden bg-[#090a12] text-slate-100">
      <header className="relative z-20 border-b border-white/[0.06] bg-[#090a12]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-slate-400 md:flex" aria-label="Navegação principal">
            <a href="#ferramentas" className="transition hover:text-white">Ferramentas</a>
            <a href="#como-funciona" className="transition hover:text-white">Como funciona</a>
            <a href="#planos" className="transition hover:text-white">Planos</a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {user ? <span className="text-sm text-slate-400">Olá, {user.name?.split(" ")[0] ?? "criador"}</span> : <Button variant="ghost" className="text-slate-300 hover:bg-white/5 hover:text-white" onClick={() => startLogin()}>Entrar</Button>}
            <Button className="bg-white text-slate-950 hover:bg-violet-100" onClick={() => startLogin()}>Criar conta <ArrowRight size={15} /></Button>
          </div>
          <Button variant="ghost" size="icon" className="text-slate-300 md:hidden" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menu"><Menu size={21} /></Button>
        </div>
        {mobileMenu && <div className="border-t border-white/[0.06] px-5 py-4 md:hidden"><div className="flex flex-col gap-4 text-sm text-slate-300"><a href="#ferramentas" onClick={() => setMobileMenu(false)}>Ferramentas</a><a href="#como-funciona" onClick={() => setMobileMenu(false)}>Como funciona</a><a href="#planos" onClick={() => setMobileMenu(false)}>Planos</a><Button className="bg-white text-slate-950" onClick={() => startLogin()}>Entrar na Prontiva</Button></div></div>}
      </header>

      <main>
        <section className="hero-grid relative isolate">
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
            <div className="max-w-3xl">
              <Badge className="mb-7 border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-violet-200"><Sparkles size={13} /> Inteligência que acompanha o seu ritmo</Badge>
              <h1 className="max-w-4xl text-5xl font-semibold leading-[1.04] tracking-[-0.065em] text-white sm:text-6xl lg:text-[78px]">Da ideia ao próximo passo, <span className="aurora-text">mais rápido.</span></h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">Ferramentas de IA práticas para criar conteúdo, organizar pensamentos e tirar projetos do papel — tudo em um só lugar.</p>
            </div>
            <div className="mt-10 max-w-2xl">
              <label className="sr-only" htmlFor="tool-search">Busque uma ferramenta</label>
              <div className="relative flex items-center">
                <Search className="absolute left-4 text-slate-500" size={19} />
                <Input id="tool-search" value={query} onChange={(e) => { setQuery(e.target.value); document.getElementById("ferramentas")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} placeholder="O que você quer criar hoje?" className="h-14 rounded-2xl border-white/10 bg-white/[0.06] pl-12 pr-32 text-base text-white shadow-[0_18px_60px_rgba(0,0,0,0.2)] placeholder:text-slate-500 focus:border-violet-400/60 focus:ring-violet-400/10" />
                <Button className="absolute right-2 h-10 rounded-xl bg-violet-500 px-4 text-sm text-white hover:bg-violet-400">Buscar</Button>
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><span className="size-1.5 rounded-full bg-emerald-400" /> 10 ferramentas prontas para você explorar</p>
            </div>
            <div className="mt-20 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/[0.07] pt-6 text-xs text-slate-500"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-violet-300" /> Sem cartão para começar</span><span className="flex items-center gap-2"><Zap size={15} className="text-violet-300" /> Feito para o Brasil</span><span className="flex items-center gap-2"><Flag size={15} className="text-violet-300" /> Português desde o primeiro clique</span></div>
          </div>
        </section>

        <section id="ferramentas" className="scroll-mt-20 border-t border-white/[0.06] bg-[#0c0d16] py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow">Seu espaço de criação</p><h2 className="section-title">Uma ferramenta para cada próximo passo.</h2></div><p className="max-w-xs text-sm leading-6 text-slate-500 md:text-right">Escolha uma trilha, encontre seu ponto de partida e avance sem complicar.</p></div>
            <div className="mb-8 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Categorias de ferramentas">{categories.map((item) => <button key={item} role="tab" aria-selected={category === item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-sm transition ${category === item ? "border-violet-300/30 bg-violet-400/10 text-violet-200" : "border-white/[0.07] text-slate-500 hover:border-white/20 hover:text-slate-300"}`}>{item}</button>)}</div>
            {filteredTools.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filteredTools.map((tool) => <ToolCard key={tool.id} tool={tool} onSelect={setSelectedTool} />)}</div> : <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center"><p className="font-medium text-white">Não encontramos essa ferramenta ainda.</p><p className="mt-2 text-sm text-slate-500">Tente outro termo ou escolha uma categoria diferente.</p></div>}
          </div>
        </section>

        <section id="como-funciona" className="border-t border-white/[0.06] py-20 lg:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mb-12 max-w-xl"><p className="eyebrow">Menos fricção, mais fluxo</p><h2 className="section-title">Você traz a intenção. A Prontiva organiza o caminho.</h2></div><div className="grid gap-10 md:grid-cols-3">{[{ n: "01", title: "Escolha seu ponto de partida", text: "Encontre a ferramenta certa para o momento em que você está — sem precisar entender de prompt.", icon: Grid2X2 }, { n: "02", title: "Dê o contexto do seu jeito", text: "Conte o que você precisa em linguagem natural. Os formulários foram pensados para serem simples.", icon: MessageSquareText }, { n: "03", title: "Refine até ficar pronto", text: "Salve, copie e volte ao histórico quando quiser. Seu processo não precisa recomeçar do zero.", icon: Check }].map(({ n, title, text, icon: Icon }) => <div key={n} className="relative border-t border-white/10 pt-5"><span className="text-xs font-semibold tracking-[0.16em] text-violet-300">{n}</span><Icon className="absolute right-0 top-5 text-slate-700" size={22} strokeWidth={1.5} /><h3 className="mt-10 text-lg font-semibold text-white">{title}</h3><p className="mt-3 max-w-xs text-sm leading-6 text-slate-500">{text}</p></div>)}</div></div></section>

        <section id="planos" className="border-t border-white/[0.06] bg-[#0c0d16] py-20 lg:py-28"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow">Comece no seu ritmo</p><h2 className="section-title">Clareza para escolher. Espaço para crescer.</h2></div><p className="max-w-sm text-sm leading-6 text-slate-500 md:text-right">Os planos estão prontos para receber limites configuráveis. Pagamentos entram somente depois da sua aprovação.</p></div><div className="grid gap-3 lg:grid-cols-3">{[{ name: "Gratuito", note: "Para experimentar sem pressão", price: "R$ 0", features: ["Acesso às ferramentas básicas", "Limite inicial de gerações", "Histórico limitado", "Espaços de anúncio leves"], action: "Começar grátis" }, { name: "Pro", note: "Para criar com consistência", price: "Em breve", features: ["Mais gerações por mês", "Histórico completo", "Ferramentas avançadas", "Experiência sem anúncios"], action: "Entrar na lista", featured: true }, { name: "Premium", note: "Para quem quer ir mais longe", price: "Em breve", features: ["Maior limite de utilização", "Acesso prioritário", "Recursos exclusivos", "Histórico completo"], action: "Entrar na lista" }].map((plan) => <Card key={plan.name} className={`relative border-white/[0.08] bg-white/[0.035] py-0 ${plan.featured ? "border-violet-400/40 bg-violet-400/[0.07] shadow-[0_0_50px_rgba(139,92,246,0.1)]" : ""}`}><CardContent className="p-7"><div className="flex items-start justify-between"><div><h3 className="text-lg font-semibold text-white">{plan.name}</h3><p className="mt-1 text-sm text-slate-500">{plan.note}</p></div>{plan.featured && <Badge className="bg-violet-400/15 text-violet-200">Mais escolhido</Badge>}</div><p className="mt-8 text-3xl font-semibold tracking-tight text-white">{plan.price}{plan.price === "R$ 0" && <span className="ml-2 text-sm font-normal text-slate-500">para sempre</span>}</p><div className="my-7 h-px bg-white/[0.07]" /><ul className="space-y-3 text-sm text-slate-400">{plan.features.map((feature) => <li key={feature} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-violet-300" />{feature}</li>)}</ul><Button variant={plan.featured ? "default" : "outline"} className={`mt-8 h-11 w-full ${plan.featured ? "bg-violet-500 text-white hover:bg-violet-400" : "border-white/10 text-slate-300 hover:bg-white/10"}`} onClick={() => plan.name === "Gratuito" ? startLogin() : toast("Lista de espera em preparação", { description: "Os pagamentos só serão ativados após a aprovação do proprietário." })}>{plan.action} <ArrowRight size={15} /></Button></CardContent></Card>)}</div></div></section>

        <section className="border-t border-white/[0.06] py-20 lg:py-24"><div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="rounded-3xl border border-violet-300/15 bg-gradient-to-br from-violet-500/[0.14] via-transparent to-blue-500/[0.08] p-8 sm:p-12 lg:flex lg:items-center lg:justify-between"><div><p className="eyebrow">Seu próximo projeto começa aqui</p><h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Uma boa ideia não precisa esperar a hora perfeita.</h2><p className="mt-4 max-w-lg text-sm leading-6 text-slate-400">Crie sua conta para desbloquear as gerações de IA e acompanhar seu processo na Prontiva.</p></div><Button className="mt-8 h-12 shrink-0 bg-white px-6 font-semibold text-slate-950 hover:bg-violet-100 lg:mt-0" onClick={() => startLogin()}>Criar minha conta <ArrowRight size={16} /></Button></div></div></section>
      </main>

      <footer className="border-t border-white/[0.06] py-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 text-xs text-slate-600 sm:flex-row sm:items-center lg:px-8"><Logo compact /><p>© 2026 Prontiva AI. Feito para transformar intenção em movimento.</p><div className="flex gap-5"><a href="#top" className="hover:text-slate-300">Privacidade</a><a href="#top" className="hover:text-slate-300">Termos</a></div></div></footer>
      {selectedTool && <GenerationPanel tool={selectedTool} onClose={() => setSelectedTool(null)} />}
    </div>
  );
}
