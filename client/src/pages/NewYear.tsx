import { AdSlot } from "@/components/AdSlot";
import { ArrowLeft, ArrowRight, Check, Copy, Link2, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

function buildMessage(name: string, oldYear: string, newYear: string) {
  const greeting = name.trim() ? `${name.trim()},` : "Que este novo ciclo,";
  return `${greeting}

Ao olhar para ${oldYear}, agradeço por cada aprendizado, cada recomeço e por tudo que me trouxe até aqui. Nem todos os dias foram fáceis, mas cada passo ajudou a construir a pessoa que sou hoje.

Que ${newYear} chegue com coragem para tentar, leveza para recomeçar e clareza para escolher o que realmente importa. Que não faltem saúde, amor, boas oportunidades e motivos sinceros para celebrar.

Obrigado, ${oldYear}. Seja bem-vindo, ${newYear}. Que seja um ano de presença, crescimento e novas histórias para guardar.`;
}

export default function NewYear() {
  const [name, setName] = useState("");
  const [oldYear, setOldYear] = useState("2026");
  const [newYear, setNewYear] = useState("2027");
  const [message, setMessage] = useState(() => buildMessage("", "2026", "2027"));

  const generate = () => setMessage(buildMessage(name, oldYear, newYear));
  const copy = async () => {
    await navigator.clipboard.writeText(message);
    toast.success("Mensagem de Ano Novo copiada");
  };
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title: "Especial de Ano Novo — Orivexa AI", text: "Crie sua mensagem de gratidão e boas-vindas ao novo ano.", url });
    else { await navigator.clipboard.writeText(url); toast.success("Link da ferramenta copiado"); }
  };
  const goToCreator = () => document.getElementById("criar-mensagem")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return <main className="new-year-page"><header className="new-year-header"><Link href="/" className="new-year-back"><ArrowLeft size={16} /> Voltar para Orivexa AI</Link><Link href="/" className="workspace-logo"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link></header><div className="new-year-ad"><AdSlot format="banner-wide" /></div><section className="new-year-hero"><div className="new-year-hero-copy"><span className="new-year-kicker"><Sparkles size={14} /> Ferramenta pública de Ano Novo</span><h1>Gratidão pelo que passou. <span>Intenção para o que vem.</span></h1><p>Crie uma mensagem bonita para agradecer pelo ano vivido e receber o novo ciclo com esperança, presença e bons desejos.</p><div className="new-year-hero-actions"><button className="new-year-primary" onClick={goToCreator}><Sparkles size={16} /> Criar minha mensagem <ArrowRight size={15} /></button><button className="new-year-share" onClick={() => void share()}><Share2 size={15} /> Convidar alguém</button></div></div><div className="new-year-banner-slot"><span>Seu espaço de campanha e convite</span><strong>ano-novo.orivexa-ai.pages.dev</strong><small>Este banner está preparado para receber o domínio personalizado quando você conectá-lo pelo GitHub e Cloudflare.</small></div></section><section id="criar-mensagem" className="new-year-workspace"><div className="new-year-form"><p className="eyebrow">Ferramenta de Ano Novo</p><h2>Um novo ano começa nas palavras.</h2><label>Nome ou destinatário<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Ana, minha família ou equipe" /></label><div className="new-year-fields"><label>Ano que passou<input value={oldYear} onChange={(event) => setOldYear(event.target.value)} inputMode="numeric" /></label><label>Novo ano<input value={newYear} onChange={(event) => setNewYear(event.target.value)} inputMode="numeric" /></label></div><button className="new-year-primary" onClick={generate}><Sparkles size={16} /> Gerar mensagem</button><ul><li><Check size={15} /> Texto pronto para compartilhar</li><li><Check size={15} /> Personalizado com os seus anos</li><li><Check size={15} /> Sem login para visitantes</li></ul></div><article className="new-year-result"><div className="new-year-result-head"><div><span>Mensagem pronta</span><h2>Um brinde ao próximo capítulo</h2></div><button onClick={() => void copy()} aria-label="Copiar mensagem"><Copy size={17} /></button></div><p>{message}</p><div className="new-year-result-actions"><button className="new-year-copy" onClick={() => void copy()}><Copy size={15} /> Copiar mensagem</button><button className="new-year-copy" onClick={() => void share()}><Link2 size={15} /> Compartilhar</button></div></article></section><section className="new-year-signup"><div><span className="new-year-kicker">Gostou do resultado?</span><h2>Crie uma conta gratuita e continue criando.</h2><p>Tenha acesso a mais de 15 ferramentas da Orivexa AI para textos, conteúdo, negócios e produtividade.</p></div><Link href="/login" className="new-year-primary">Criar conta grátis <ArrowRight size={15} /></Link></section><div className="new-year-ad new-year-ad-bottom"><AdSlot format="widget" /></div></main>;
}
