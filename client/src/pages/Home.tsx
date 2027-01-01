import { AdSlot } from "@/components/AdSlot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Menu,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { MouseEvent, useState } from "react";
import { Link } from "wouter";

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="landing-logo" aria-label="Orivexa AI, início">
      <span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span>
      {!compact && <span className="brand-wordmark">orivexa<span>.ai</span></span>}
    </Link>
  );
}

const featureCards = [
  {
    eyebrow: "Conteúdo",
    title: "Tire o rascunho da cabeça",
    text: "Legendas, roteiros, títulos e ideias para você publicar com mais clareza.",
    icon: WandSparkles,
    accent: "violet",
  },
  {
    eyebrow: "Negócios",
    title: "Dê forma ao próximo projeto",
    text: "Nomes, descrições e caminhos práticos para transformar intenção em movimento.",
    icon: Zap,
    accent: "blue",
  },
  {
    eyebrow: "Produtividade",
    title: "Organize o que importa",
    text: "Mensagens e assistentes que ajudam você a decidir, escrever e seguir em frente.",
    icon: MessageSquareText,
    accent: "cyan",
  },
];

const plans = [
  { name: "Gratuito", description: "Para experimentar sem pressão", price: "R$ 0", action: "Começar grátis", featured: false },
  { name: "Pro", description: "Para criar com consistência", price: "Em breve", action: "Conhecer o Pro", featured: true },
  { name: "Premium", description: "Para quem quer ir mais longe", price: "Em breve", action: "Conhecer o Premium", featured: false },
];

export default function Home() {
  const { user } = useAuth();
  const [mobileMenu, setMobileMenu] = useState(false);
  const workspacePath = user ? "/workspace" : "/login";
  const scrollToTools = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("recursos")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", "#recursos");
  };

  return (
    <div className="landing-shell">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Logo />
          <nav className="landing-nav" aria-label="Navegação principal">
            <a href="#recursos">Recursos</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#planos">Planos</a>
          </nav>
          <div className="landing-header-actions">
            <Link href={workspacePath} className="landing-login">{user ? "Abrir workspace" : "Entrar"}</Link>
            <Link href={workspacePath} className="button-link primary-link">Começar agora <ArrowRight size={15} /></Link>
          </div>
          <Button variant="ghost" size="icon" className="landing-menu-button" onClick={() => setMobileMenu((value) => !value)} aria-label={mobileMenu ? "Fechar menu" : "Abrir menu"}>
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </Button>
        </div>
        {mobileMenu && (
          <div className="landing-mobile-menu">
            <a href="#recursos" onClick={() => setMobileMenu(false)}>Recursos</a>
            <a href="#como-funciona" onClick={() => setMobileMenu(false)}>Como funciona</a>
            <a href="#planos" onClick={() => setMobileMenu(false)}>Planos</a>
            <Link href={workspacePath} className="button-link primary-link" onClick={() => setMobileMenu(false)}>{user ? "Abrir workspace" : "Entrar na Orivexa"}</Link>
          </div>
        )}
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-glow landing-hero-glow-one" />
          <div className="landing-hero-glow landing-hero-glow-two" />
          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <Badge className="hero-badge"><Sparkles size={13} /> Seu próximo passo começa aqui</Badge>
              <h1>Crie com mais clareza. <span>Avance com IA.</span></h1>
              <p>Ferramentas práticas para transformar ideias soltas em textos, planos e decisões que você consegue usar de verdade.</p>
              <div className="landing-hero-actions">
                <Link href={workspacePath} className="button-link primary-link">{user ? "Ir para o workspace" : "Começar gratuitamente"} <ArrowRight size={16} /></Link>
                <a href="#recursos" className="landing-tools-link" onClick={scrollToTools}><span><ChevronDown size={15} /></span> Ver ferramentas</a>
              </div>
              <div className="landing-trust-row">
                <span><ShieldCheck size={15} /> Sem cartão para começar</span>
                <span><Check size={15} /> Português desde o primeiro clique</span>
              </div>
            </div>
            <div className="landing-hero-preview" aria-label="Prévia do workspace Orivexa AI">
              <div className="preview-window-bar"><span /><span /><span /><small>orivexa / workspace</small></div>
              <div className="preview-window-body">
                <div className="preview-sidebar"><span className="preview-sidebar-logo"><img src="/orivexa-icon.png" alt="" /></span><i /><i /><i /><i /><div className="preview-sidebar-bottom" /></div>
                <div className="preview-main">
                  <div className="preview-main-top"><span className="preview-kicker">BOM DIA, CRIADOR</span><span className="preview-avatar">D</span></div>
                  <h2>O que vamos criar hoje?</h2>
                  <p>Escolha um ponto de partida e deixe a Orivexa organizar o próximo passo.</p>
                  <div className="preview-search"><Sparkles size={15} /><span>Buscar uma ferramenta...</span><kbd>⌘ K</kbd></div>
                  <div className="preview-cards"><div><WandSparkles size={17} /><strong>Ideias para vídeos</strong><small>Conteúdo</small></div><div><MessageSquareText size={17} /><strong>Mensagem profissional</strong><small>Produtividade</small></div></div>
                  <div className="preview-progress"><span>Seu fluxo de criação</span><b /><b /><b /><em>3 de 3</em></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="landing-ad-band"><AdSlot format="banner-wide" /><AdSlot format="banner-mobile" /></div>
        <div className="landing-new-year-banner"><div><span className="new-year-banner-kicker">ESPECIAL ORIVEXA AI · 2027</span><h2>Feche o ano com gratidão. Comece o próximo com intenção.</h2><p>Crie uma mensagem personalizada para compartilhar com quem importa.</p></div><Link href="/ano-novo" className="landing-new-year-link">Abrir experiência <ArrowRight size={15} /></Link></div>

        <section id="recursos" className="landing-section landing-section-muted">
          <div className="landing-container">
            <div className="landing-section-heading"><div><p className="eyebrow">Um espaço para fazer acontecer</p><h2>Menos abas abertas. Mais coisas saindo do papel.</h2></div><p>O workspace reúne suas ferramentas em um único fluxo, com a simplicidade de que você precisa para começar.</p></div>
            <div className="landing-feature-grid">{featureCards.map(({ eyebrow, title, text, icon: Icon, accent }) => <article key={title} className="landing-feature-card"><span className={`landing-feature-icon ${accent}`}><Icon size={21} /></span><p className="landing-feature-eyebrow">{eyebrow}</p><h3>{title}</h3><p>{text}</p><Link href={workspacePath}>Explorar no workspace <ArrowRight size={15} /></Link></article>)}</div>
            <AdSlot format="widget" className="landing-native-ad" />
          </div>
        </section>

        <section id="como-funciona" className="landing-section landing-process-section">
          <div className="landing-container">
            <div className="landing-section-heading"><div><p className="eyebrow">Um fluxo simples</p><h2>Você traz a intenção. A Orivexa organiza o caminho.</h2></div></div>
            <div className="landing-process-grid"><div><span>01</span><h3>Escolha uma ferramenta</h3><p>Comece pelo que você quer resolver, sem precisar dominar prompts ou configurações.</p></div><div><span>02</span><h3>Conte do seu jeito</h3><p>Escreva o contexto em linguagem natural. Quanto mais claro o ponto de partida, melhor o resultado.</p></div><div><span>03</span><h3>Refine e siga</h3><p>Edite, copie e volte quando quiser. Seu histórico fica no workspace para você continuar.</p></div></div>
            <div className="landing-callout"><div><p className="eyebrow">Pronto para experimentar?</p><h3>Uma boa ideia não precisa esperar a hora perfeita.</h3></div><Link href={workspacePath} className="button-link primary-link">Criar minha conta <ArrowRight size={16} /></Link></div>
          </div>
        </section>

        <section id="planos" className="landing-section landing-section-muted">
          <div className="landing-container"><div className="landing-section-heading"><div><p className="eyebrow">Comece no seu ritmo</p><h2>Clareza para escolher. Espaço para crescer.</h2></div><p>O plano gratuito já é suficiente para você conhecer a experiência. As opções pagas serão ativadas somente com sua aprovação.</p></div><div className="landing-plans">{plans.map((plan) => <article key={plan.name} className={`landing-plan ${plan.featured ? "featured" : ""}`}><div className="landing-plan-top"><div><h3>{plan.name}</h3><p>{plan.description}</p></div>{plan.featured && <span>Em destaque</span>}</div><strong>{plan.price}</strong>{plan.name === "Gratuito" && <small>para sempre</small>}<ul><li><Check size={15} /> Ferramentas essenciais</li><li><Check size={15} /> Histórico para continuar</li><li><Check size={15} /> Experiência em português</li></ul><Link href={workspacePath} className={`button-link ${plan.featured ? "primary-link" : "secondary-link"}`}>{plan.action} <ArrowRight size={15} /></Link></article>)}</div></div>
        </section>
      </main>

      <footer className="landing-footer"><div className="landing-container landing-footer-inner"><div className="landing-footer-brand"><Logo /><p>Ferramentas práticas para transformar ideias em próximos passos.</p><small>© 2027 Orivexa AI</small></div><nav className="landing-footer-links" aria-label="Explorar"><strong>Explorar</strong><a href="#recursos">Recursos</a><a href="#como-funciona">Como funciona</a><a href="#planos">Planos</a><Link href={workspacePath}>{user ? "Workspace" : "Entrar"}</Link></nav><nav className="landing-footer-links" aria-label="Informações"><strong>Informações</strong><Link href="/privacidade">Privacidade</Link><Link href="/termos">Termos de uso</Link><Link href="/cookies">Cookies</Link><Link href="/seguranca">Segurança</Link></nav></div></footer>
    </div>
  );
}
