
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdSlot } from "@/components/AdSlot";
import WorkspaceOverview from "@/components/WorkspaceOverview";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight,
  Bookmark,
  Check,
  Cable,
<<<<<<< ours
	  ChevronRight,
	  Copy,
	  Download,
  ExternalLink,
	  Feather,
=======
  ChevronRight,
  Copy,
  Download,
  Feather,
>>>>>>> theirs
  FileText,
  Grid2X2,
  HelpCircle,
  History,
  Lightbulb,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquareText,
  Languages,
  ShieldCheck,
  Timer,
  Search,
  Share2,
  Settings2,
  Sparkles,
  Target,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Fragment, FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";

type Tool = { id: string; name: string; description: string; category: string; icon: LucideIcon; accent: string; fields: string[]; cost?: number; badge?: string };

const tools: Tool[] = [
  { id: "titulos", name: "Títulos chamativos", description: "Encontre ângulos que fazem a pessoa querer continuar lendo.", category: "Conteúdo", icon: Zap, accent: "blue", fields: ["Tema ou promessa", "Formato do conteúdo"], badge: "Para viralizar" },
  { id: "videos", name: "Ideias para vídeos", description: "Destrave pautas, ganchos e formatos para o seu próximo vídeo.", category: "Conteúdo", icon: WandSparkles, accent: "blue", fields: ["Nicho ou tema", "Onde você vai publicar?"], badge: "Em alta" },
  { id: "legendas", name: "Legendas para Instagram", description: "Transforme uma ideia em uma legenda com a sua voz.", category: "Conteúdo", icon: Feather, accent: "violet", fields: ["Título ou gancho do post", "Sobre o que é o post?", "Tamanho da legenda"], badge: "Mais usado" },
  { id: "roteiros", name: "Roteiros para vídeos", description: "Estruture começo, meio e fim para gravar com confiança.", category: "Conteúdo", icon: FileText, accent: "cyan", fields: ["Tema do vídeo", "Duração desejada"] },
  { id: "textos", name: "Gerador de textos", description: "Comece rascunhos, posts e textos do zero com mais direção.", category: "Conteúdo", icon: FileText, accent: "violet", fields: ["O que você quer escrever?", "Tamanho aproximado"] },
  { id: "qrcode", name: "Gerar QR Code", description: "Transforme um link ou texto em um QR Code pronto para baixar.", category: "Produtividade", icon: Target, accent: "blue", fields: ["URL ou texto para codificar", "Cor do QR Code"], cost: 2, badge: "Mais rápido" },
  { id: "nomes", name: "Nomes para empresas", description: "Explore nomes memoráveis para marcas que ainda estão nascendo.", category: "Negócios", icon: Target, accent: "pink", fields: ["O que a empresa faz?", "Personalidade da marca"] },
  { id: "produtos", name: "Descrição de produtos", description: "Apresente benefícios com clareza para vender melhor.", category: "Negócios", icon: FileText, accent: "cyan", fields: ["Nome e detalhes do produto", "Perfil do cliente"] },
  { id: "negocios", name: "Ideias de negócios", description: "Cruze seus interesses com problemas reais que merecem solução.", category: "Negócios", icon: Lightbulb, accent: "amber", fields: ["Seus interesses ou habilidades", "Quanto tempo você tem?"] },
  { id: "assistente", name: "Assistente Orivexa", description: "Converse para organizar ideias, tarefas e próximos passos.", category: "Produtividade", icon: Sparkles, accent: "pink", fields: ["O que você quer resolver hoje?"], badge: "Mais útil" },
  { id: "profissionais", name: "Mensagens profissionais", description: "Escreva com firmeza, contexto e cuidado em poucos minutos.", category: "Produtividade", icon: MessageSquareText, accent: "amber", fields: ["Qual é a situação?", "Para quem você vai enviar?"] },
  { id: "contador-palavras", name: "Contador de palavras", description: "Veja palavras, caracteres, frases e tempo estimado de leitura.", category: "Produtividade", icon: FileText, accent: "blue", fields: ["Cole ou escreva seu texto"], badge: "Mais rápido" },
  { id: "gerador-senhas", name: "Gerador de senhas", description: "Crie senhas fortes e personalizáveis para suas contas.", category: "Produtividade", icon: ShieldCheck, accent: "green", fields: ["Tamanho da senha", "Incluir símbolos?", "Incluir números?"], badge: "Mais útil" },
  { id: "tradutor", name: "Tradutor de textos", description: "Traduza textos preservando o sentido e o tom da mensagem.", category: "Conteúdo", icon: Languages, accent: "cyan", fields: ["Texto para traduzir", "Idioma de destino"], badge: "Para criar" },
  { id: "contagem-regressiva", name: "Contagem regressiva", description: "Descubra quanto falta para uma data ou quanto tempo já passou.", category: "Produtividade", icon: Timer, accent: "violet", fields: ["Data e hora de referência", "Nome do evento", "Cor principal", "Estilo da página"], badge: "Ao vivo" },
];

const categories = ["Tudo", "Conteúdo", "Negócios", "Produtividade"];

async function generateTool(input: { toolId: string; prompt: string; context?: string }) {
  const { data } = await supabase.auth.getSession();
  const response = await fetch("/api/ai/generate", {
    method: "POST",
    headers: { "content-type": "application/json", ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) },
    credentials: "include",
    body: JSON.stringify(input),
  });
  const payload = (await response.json().catch(() => ({}))) as { text?: string; message?: string; detail?: string; model?: string; usage?: { total_tokens?: number; prompt_tokens?: number; completion_tokens?: number } };
  if (!response.ok || typeof payload.text !== "string") throw new Error([payload.message, payload.detail].filter(Boolean).join(" ") || "A geração não ficou disponível agora. Tente novamente em instantes.");
  return payload;
}

function WorkspaceLogo() {
  return <Link href="/" className="workspace-logo" aria-label="Voltar para a home"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link>;
}

function ToolCard({ tool, favorite, onFavorite, onSelect }: { tool: Tool; favorite: boolean; onFavorite: () => void; onSelect: () => void }) {
  const Icon = tool.icon;
  return <article className="workspace-tool-card"><div className="workspace-tool-card-top"><span className={`tool-icon ${tool.accent}`}><Icon size={19} /></span><div className="workspace-tool-card-actions">{tool.cost ? <span className="workspace-tool-cost">{tool.cost} créditos</span> : null}<button className={`workspace-favorite ${favorite ? "active" : ""}`} onClick={onFavorite} aria-label={favorite ? `Remover ${tool.name} dos favoritos` : `Favoritar ${tool.name}`}>★</button></div></div><div className="workspace-tool-card-meta"><p className="workspace-tool-category">{tool.category}</p>{tool.badge && <span className={`workspace-tool-badge ${tool.badge === "Para viralizar" ? "viral" : tool.badge === "Mais usado" ? "used" : tool.badge === "Mais útil" ? "useful" : "fast"}`}>{tool.badge}</span>}</div><h3>{tool.name}</h3><p>{tool.description}</p><button className="workspace-tool-action" onClick={onSelect}>Abrir ferramenta <ArrowRight size={15} /></button></article>;
}

type InstagramResult = { title: string; caption: string };
type QRCodeResult = { kind: "qrcode"; value: string; url: string; color: string };
type GenerationResult = string | InstagramResult | QRCodeResult;

const CREDIT_BALANCE_KEY = "orivexa.credits.remaining";

function qrCodeUrl(value: string, color: string) {
  const encodedValue = encodeURIComponent(value);
  const encodedColor = encodeURIComponent(color.replace("#", ""));
  return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodedValue}&color=${encodedColor}&qzone=2`;
}

function countdownShareUrl(values: Record<string, string>) {
  const params = new URLSearchParams({
    data: values["Data e hora de referência"] ?? "",
    titulo: values["Nome do evento"]?.trim() || "Meu evento",
    cor: values["Cor principal"] || "#287be8",
    layout: values["Estilo da página"] || "Aurora",
  });
  return `${window.location.origin}/cronometro?${params.toString()}`;
}

function parseInstagramResult(text: string): InstagramResult {
  const clean = text.replace(/\r/g, '').trim();
  const titleMatch = clean.match(/(?:^|\n)\s*(?:TÍTULO|TITULO|GANCHO)\s*:\s*(.*?)(?=\n|$)/i);
  const captionMatch = clean.match(/(?:^|\n)\s*(?:LEGENDA|CAPTION)\s*:\s*([\s\S]*)$/i);
  if (titleMatch && captionMatch) return { title: titleMatch[1].trim(), caption: captionMatch[1].trim() };
  const [firstLine, ...rest] = clean.split('\n').map((line) => line.trim()).filter(Boolean);
  return { title: firstLine?.replace(/^#+\s*/, '') || 'Legenda para Instagram', caption: rest.join('\n').replace(/^(?:LEGENDA|CAPTION)\s*:\s*/i, '').trim() || clean };
}

function cleanGeneratedText(text: string) {
  return text.replace(/\*{1,3}|_{2,3}|`{1,3}/g, '').replace(/^\s*#{1,6}\s*/gm, '').replace(/^\s*[-•]\s*/gm, '').replace(/^\s*(?:aqui estão|a seguir|claro,|com base no que você pediu)[^\n]*\n?/gim, '').replace(/^\s*\([^\n()]{2,32}\)\s*$/gm, '').replace(/\b2025\b|\b2026\b/g, '2027').replace(/\n{3,}/g, '\n\n').trim();
}

function ResultBlocks({ text, onCopy }: { text: string; onCopy: (text: string, label: string) => void }) {
  const lines = cleanGeneratedText(text).split('\n').map((line) => line.trim()).filter(Boolean);
  const blocks: Array<{ label: string; body: string }> = [];
  let current: { label: string; body: string[] } | null = null;
  const marker = /^(?:(PROPOSTA|IDEIA|OPÇÃO|OPCAO|ESPAÇO|ESPACO|VERSÃO|VERSAO|ALTERNATIVA|MODELO|SUGESTÃO|SUGESTAO)\s*(\d+|UM|DOIS|TRÊS|TRES|QUATRO|CINCO)?|(\d+)[.)])\s*[:\-]?\s*(.*)$/i;
  for (const line of lines) {
    const match = line.match(marker);
    if (match) {
      if (current) blocks.push({ label: current.label, body: current.body.join('\n').trim() });
      const label = match[1] ? `${match[1]}${match[2] ? ` ${match[2]}` : ''}` : `OPÇÃO ${match[3]}`;
      current = { label, body: match[4] ? [match[4]] : [] };
    } else if (current) current.body.push(line);
    else current = { label: 'Resultado', body: [line] };
  }
  if (current) blocks.push({ label: current.label, body: current.body.join('\n').trim() });
  return <div className="workspace-clean-result">{blocks.filter((block) => block.body).map((block, index) => <article className="workspace-clean-card" key={`${block.label}-${index}`}><div className="workspace-clean-card-content"><small>{block.label}</small><p>{block.body}</p></div><button onClick={() => onCopy(block.body, "Conteúdo")} aria-label="Copiar conteúdo"><Copy size={15} /> Copiar conteúdo</button></article>)}</div>;
}

function GenerationPanel({ tool, onClose, onCreditsUsed }: { tool: Tool; onClose: () => void; onCreditsUsed: (amount: number) => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [advancedValues, setAdvancedValues] = useState<Record<string, string>>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState('');
  const [countdownTarget, setCountdownTarget] = useState<string | null>(null);
<<<<<<< ours
	  const [saved, setSaved] = useState(false);
	  const Icon = tool.icon;
	  const isInstagram = tool.id === 'legendas';
	  const isQRCode = tool.id === 'qrcode';
  const isCountdown = tool.id === 'contagem-regressiva';
  const supportsAdvanced = !['qrcode', 'contador-palavras', 'gerador-senhas', 'contagem-regressiva'].includes(tool.id);
=======
  const [saved, setSaved] = useState(false);
  const Icon = tool.icon;
  const isInstagram = tool.id === 'legendas';
  const isQRCode = tool.id === 'qrcode';
>>>>>>> theirs

  useEffect(() => {
    if (tool.id !== 'contagem-regressiva' || !countdownTarget) return;
    const update = () => {
      const difference = new Date(countdownTarget).getTime() - Date.now();
      const totalSeconds = Math.floor(Math.abs(difference) / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const eventName = values['Nome do evento']?.trim() || 'seu evento';
      setResult(difference >= 0 ? `CONTAGEM REGRESSIVA PARA ${eventName.toUpperCase()}:\nFaltam ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos.` : `TEMPO DECORRIDO DESDE ${eventName.toUpperCase()}:\nJá se passaram ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos.`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [countdownTarget, tool.id, values]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSaved(false);
    setIsPending(true);
    const answers = tool.fields.map((field) => values[field] ?? '');
    try {
      if (tool.id === 'contador-palavras') {
        const text = answers[0].trim();
        if (!text) throw new Error('Cole ou escreva um texto para contar.');
        const words = text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
        const sentences = text.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean).length;
        setResult(`PALAVRAS: ${words.length}\nCARACTERES: ${text.length}\nFRASES: ${sentences}\nTEMPO DE LEITURA: aproximadamente ${Math.max(1, Math.ceil(words.length / 200))} min`);
        trackEvent({ type: 'generation_success', toolId: tool.id, model: 'local' });
        return;
      }
      if (tool.id === 'gerador-senhas') {
        const length = Math.min(64, Math.max(8, Number(answers[0]) || 16));
        const includeSymbols = !answers[1] || /sim|s|yes/i.test(answers[1]);
        const includeNumbers = !answers[2] || /sim|s|yes/i.test(answers[2]);
        const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
        const numbers = '23456789';
        const symbols = '!@#$%&*+=?-_';
        const pool = letters + (includeNumbers ? numbers : '') + (includeSymbols ? symbols : '');
        const values = new Uint32Array(length);
        crypto.getRandomValues(values);
        const password = Array.from(values, (value) => pool[value % pool.length]).join('');
        setResult(`SENHA GERADA:\n${password}\n\nTAMANHO: ${length} caracteres\nFORÇA: alta`);
        trackEvent({ type: 'generation_success', toolId: tool.id, model: 'local' });
        return;
      }
      if (tool.id === 'contagem-regressiva') {
        const target = new Date(answers[0]);
        if (Number.isNaN(target.getTime())) throw new Error('Informe uma data e hora válidas.');
        const difference = target.getTime() - Date.now();
        const totalSeconds = Math.floor(Math.abs(difference) / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const eventName = answers[1].trim() || 'seu evento';
        setCountdownTarget(answers[0]);
        setResult(difference >= 0 ? `CONTAGEM REGRESSIVA PARA ${eventName.toUpperCase()}:\nFaltam ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos.` : `TEMPO DECORRIDO DESDE ${eventName.toUpperCase()}:\nJá se passaram ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos.`);
        trackEvent({ type: 'generation_success', toolId: tool.id, model: 'local' });
        return;
      }
      if (isQRCode) {
        const value = answers[0].trim();
        const color = answers[1] || '#000000';
        if (!value) throw new Error('Informe um link ou texto para gerar o QR Code.');
        const remaining = Number(localStorage.getItem(CREDIT_BALANCE_KEY) ?? '10');
        if (!Number.isFinite(remaining) || remaining < (tool.cost ?? 0)) throw new Error('Você não tem créditos suficientes para gerar este QR Code.');

<<<<<<< ours
	        return;
	      }
	      const labeledAnswers = tool.fields.map((field, index) => `${field}: ${answers[index] || 'Não informado'}`).join('\n');
      const advancedContext = Object.entries(advancedValues).filter(([, value]) => value.trim()).map(([key, value]) => `${key}: ${value}`).join('\n');
=======
        setResult({ kind: 'qrcode', value, color, url: qrCodeUrl(value, color) });
        localStorage.setItem(CREDIT_BALANCE_KEY, String(remaining - (tool.cost ?? 0)));
        onCreditsUsed(tool.cost ?? 0);
        trackEvent({ type: "credit_spend", toolId: tool.id, credits: tool.cost ?? 0 });
        trackEvent({ type: "generation_success", toolId: tool.id, model: "qrcode" });
        return;
      }
>>>>>>> theirs
      const request = isInstagram
        ? {
            toolId: tool.id,
            prompt: `Título ou gancho: ${answers[0]}\nTema e proposta do post: ${answers[1]}\nTamanho desejado: ${answers[2]}`,
            context: `Entregue obrigatoriamente neste formato, sem texto antes: TÍTULO: [um título curto e forte]\nLEGENDA: [a legenda completa]. Não use markdown nos marcadores.\n\n${labeledAnswers}\n${advancedContext}`,
          }
<<<<<<< ours
        : { toolId: tool.id, prompt: answers[0], context: `${labeledAnswers}\n${advancedContext}` };
	      const data = await generateTool(request);
	      setResult(isInstagram ? parseInstagramResult(data.text ?? '') : data.text ?? '');
	      trackEvent({ type: "generation_success", toolId: tool.id, tokens: data.usage?.total_tokens, model: data.model });
	    } catch (cause) {
	      setError(cause instanceof Error ? cause.message : 'Não foi possível gerar agora.');
	      trackEvent({ type: "generation_error", toolId: tool.id, errorCode: "generation_failed" });
=======
        : { toolId: tool.id, prompt: answers[0], context: answers.slice(1).filter(Boolean).join('\n') };
      const data = await generateTool(request);
      setResult(isInstagram ? parseInstagramResult(data.text ?? '') : data.text ?? '');
      trackEvent({ type: "generation_success", toolId: tool.id, tokens: data.usage?.total_tokens, model: data.model });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível gerar agora.');
      trackEvent({ type: "generation_error", toolId: tool.id, errorCode: "generation_failed" });
>>>>>>> theirs
    } finally {
      setIsPending(false);
    }
  };

  const copyText = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copiado`);
  };

  const shareText = async (title: string, text: string, url: string) => {
    try {
      const canShare = typeof navigator.share === 'function';
      if (canShare) await navigator.share({ title, text, url });
      else await navigator.clipboard.writeText(`${text}\n${url}`);
      toast.success(canShare ? 'Compartilhamento aberto' : 'Mensagem de compartilhamento copiada');
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') return;
      toast.error('Não foi possível compartilhar agora.');
    }
  };

  const saveResult = async () => {
    if (!result) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { toast.error('Entre na sua conta para salvar resultados.'); return; }
    const { error: saveError } = await supabase.from('saved_results').insert({ user_id: auth.user.id, tool_id: tool.id, title: `Resultado — ${tool.name}`, content: result });
    if (saveError) { toast.error('Não foi possível salvar agora. Tente novamente.'); return; }
    setSaved(true);
    toast.success('Resultado salvo na sua conta');
  };

  const downloadQRCode = async (url: string) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('download_failed');
      const blobUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = 'orivexa-qrcode.png';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
      toast.info('O QR Code foi aberto em uma nova aba. Toque e salve a imagem.');
    }
  };

  const qrResult = result && typeof result !== 'string' && 'kind' in result ? result : null;
  const instagramResult = result && typeof result !== 'string' && !('kind' in result) ? result : null;
  const generatedPassword = typeof result === 'string' ? result.match(/^SENHA GERADA:\n([^\n]+)/)?.[1] ?? null : null;

  return <section className="workspace-tool-page" aria-label={tool.name}>
    <div className={`workspace-generation-panel ${(isInstagram || isQRCode) && result ? 'workspace-generation-panel-result' : ''}`}>
      <div className="workspace-panel-header">
        <div className="workspace-panel-title"><span className={`tool-icon ${tool.accent}`}><Icon size={19} /></span><div><p className="workspace-tool-category">{tool.category}</p><h2>{tool.name}</h2></div></div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar"><X size={18} /></Button>
      </div>
      {result ? <div className="workspace-result">
        <div className="workspace-result-hero"><div className="workspace-result-orb"><Sparkles size={20} /></div><div><p className="workspace-tool-category">Resultado pronto</p><h3>{isInstagram ? 'Sua legenda está pronta para publicar' : 'Seu resultado'}</h3><span>Revise, copie e salve para usar quando quiser.</span></div></div>
<<<<<<< ours
	        {typeof result === 'string' ? tool.id === 'gerador-senhas' && generatedPassword ? <div className="workspace-password-result"><small>SENHA GERADA</small><strong>{generatedPassword}</strong><p>Copie somente a senha. As configurações ficam separadas para você consultar quando precisar.</p><Button className="primary-button" onClick={() => void copyText(generatedPassword, 'Senha')}><Copy size={16} /> Copiar somente a senha</Button></div> : <ResultBlocks text={result} onCopy={copyText} /> : qrResult ? <div className="qrcode-result-card"><div className="qrcode-preview"><img src={qrResult.url} alt="QR Code gerado" /></div><div className="qrcode-result-copy"><small>QR CODE PRONTO</small><h4>Seu código foi gerado</h4><p>{qrResult.value}</p><label className="qrcode-color-control"><span>Mudar cor do QR Code</span><input type="color" value={qrResult.color} onChange={(event) => setResult({ ...qrResult, color: event.target.value, url: qrCodeUrl(qrResult.value, event.target.value) })} /></label><span>Cor escolhida: <i style={{ backgroundColor: qrResult.color }} /> {qrResult.color.toUpperCase()}</span><div className="qrcode-result-actions"><Button className="primary-button" onClick={() => void downloadQRCode(qrResult.url)}><Download size={16} /> Baixar PNG</Button><Button variant="outline" className="outline-button" onClick={() => void copyText(qrResult.value, 'Conteúdo')}><Copy size={16} /> Copiar conteúdo</Button><Button variant="outline" className="outline-button" onClick={() => void shareText('Meu QR Code no Orivexa AI', 'Fiz este QR Code no Orivexa AI. Crie o seu também:', `${window.location.origin}/workspace/qrcode`)}><Share2 size={16} /> Compartilhar</Button></div></div></div> : <div className="instagram-result-grid">
	          <section className="instagram-result-card"><div className="instagram-result-card-head"><div><small>TÍTULO DO POST</small><h4>{instagramResult!.title}</h4></div><Button variant="ghost" size="icon" onClick={() => void copyText(instagramResult!.title, 'Título')} aria-label="Copiar título"><Copy size={16} /></Button></div><button className="instagram-copy-link" onClick={() => void copyText(instagramResult!.title, 'Título')}><Copy size={14} /> Copiar título</button></section>
	          <section className="instagram-result-card instagram-caption-card"><div className="instagram-result-card-head"><div><small>LEGENDA</small><p>{instagramResult!.caption}</p></div><Button variant="ghost" size="icon" onClick={() => void copyText(instagramResult!.caption, 'Legenda')} aria-label="Copiar legenda"><Copy size={16} /></Button></div><button className="instagram-copy-link" onClick={() => void copyText(instagramResult!.caption, 'Legenda')}><Copy size={14} /> Copiar legenda</button></section>
        </div>}
        <div className="workspace-result-actions"><Button className={`workspace-save-button ${saved ? 'saved' : ''}`} onClick={() => void saveResult()} disabled={saved}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Salvo na conta' : 'Salvar na conta'}</Button>{instagramResult && <Button variant="outline" className="outline-button" onClick={() => void copyText(`${instagramResult.title}\n\n${instagramResult.caption}`, 'Título e legenda')}><Copy size={16} /> Copiar tudo</Button>}{isCountdown && <><Button variant="outline" className="outline-button" onClick={() => void shareText('Minha contagem regressiva no Orivexa AI', 'Criei uma contagem regressiva personalizada no Orivexa AI:', countdownShareUrl(values))}><Share2 size={16} /> Compartilhar página</Button><Button variant="ghost" onClick={() => window.open(countdownShareUrl(values), '_blank', 'noopener,noreferrer')}><ExternalLink size={16} /> Abrir página</Button></>}<Button variant="ghost" onClick={() => setResult(null)}>Gerar novamente</Button></div>
	    </div> : <form onSubmit={submit} className="workspace-generation-form"><div className="workspace-form-intro"><span className="workspace-form-step">01</span><p>{isQRCode ? `Este gerador consome ${tool.cost} créditos por código criado.` : isCountdown ? 'Crie um cronômetro visual, escolha o tema e compartilhe uma página pronta.' : 'Preencha o contexto principal e, se quiser, refine o resultado com opções avançadas.'}</p></div>{tool.fields.map((field, index) => <label key={field}><span><b>0{index + 1}</b>{field}</span>{tool.id === 'gerador-senhas' && index === 0 ? <Input required type="number" min={8} max={64} value={values[field] ?? '16'} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder="Entre 8 e 64" /> : tool.id === 'gerador-senhas' && index > 0 ? <div className="workspace-choice-row">{['Sim', 'Não'].map((choice) => <button type="button" key={choice} className={values[field] === choice ? 'active' : ''} onClick={() => setValues({ ...values, [field]: choice })}>{choice}</button>)}</div> : tool.id === 'tradutor' && index === 1 ? <select required className="workspace-select" value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })}><option value="">Escolha o idioma de destino</option><option>Português (Brasil)</option><option>Inglês</option><option>Espanhol</option><option>Francês</option><option>Italiano</option><option>Alemão</option><option>Japonês</option><option>Coreano</option></select> : isCountdown && index === 0 ? <input required type="datetime-local" value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} /> : isCountdown && index === 2 ? <input className="workspace-color-input" type="color" value={values[field] ?? '#287be8'} onChange={(event) => setValues({ ...values, [field]: event.target.value })} aria-label="Escolher cor da contagem regressiva" /> : isCountdown && index === 3 ? <select className="workspace-select" value={values[field] ?? 'Aurora'} onChange={(event) => setValues({ ...values, [field]: event.target.value })}><option>Aurora</option><option>Minimalista</option><option>Contraste</option></select> : index === 0 ? <textarea required rows={4} value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder={isInstagram && index === 0 ? 'Ex.: 5 hábitos para trabalhar melhor' : isQRCode ? 'Ex.: https://orivexa-ai.pages.dev' : 'Escreva com suas palavras...'} /> : isQRCode ? <input className="workspace-color-input" type="color" value={values[field] ?? '#000000'} onChange={(event) => setValues({ ...values, [field]: event.target.value })} aria-label="Escolher cor do QR Code" /> : <Input required value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder={isInstagram && field === 'Tamanho da legenda' ? 'Ex.: curta, média ou até 1.000 caracteres' : 'Digite aqui'} />}</label>)}{supportsAdvanced && <section className="workspace-advanced-options"><button type="button" className="workspace-advanced-toggle" onClick={() => setAdvancedOpen((open) => !open)}><Settings2 size={15} /><span>Opções avançadas</span><small>opcionais</small><ChevronRight size={15} className={advancedOpen ? 'open' : ''} /></button>{advancedOpen && <div className="workspace-advanced-grid"><label>Tom<select value={advancedValues.Tom ?? ''} onChange={(event) => setAdvancedValues({ ...advancedValues, Tom: event.target.value })}><option value="">Escolher tom</option><option>Direto e objetivo</option><option>Leve e descontraído</option><option>Profissional</option><option>Inspirador</option></select></label><label>Público<select value={advancedValues.Público ?? ''} onChange={(event) => setAdvancedValues({ ...advancedValues, Público: event.target.value })}><option value="">Escolher público</option><option>Iniciantes</option><option>Clientes em potencial</option><option>Seguidores</option><option>Equipe interna</option></select></label><label>Formato<select value={advancedValues.Formato ?? ''} onChange={(event) => setAdvancedValues({ ...advancedValues, Formato: event.target.value })}><option value="">Escolher formato</option><option>Prático e escaneável</option><option>Criativo e diferente</option><option>Premium e refinado</option><option>Com exemplos</option></select></label></div>}</section>}{supportsAdvanced && <div className="workspace-connector-note"><Cable size={15} /><span><strong>Contexto conectado</strong> nenhum conector ativo nesta sessão</span><Link href="/workspace/integracoes">Ver conectores recomendados <ArrowRight size={13} /></Link></div>}{error && <p className="workspace-error">{error}</p>}<div className="workspace-panel-actions"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" className="primary-button" disabled={isPending}>{isPending ? <><Loader2 size={16} className="animate-spin" /> {isQRCode ? 'Gerando...' : 'Gerando...'}</> : <><WandSparkles size={16} /> {isQRCode ? `Gerar QR Code (${tool.cost} créditos)` : 'Gerar com IA'}</>}</Button></div></form>}
=======
        {typeof result === 'string' ? tool.id === 'gerador-senhas' && generatedPassword ? <div className="workspace-password-result"><small>SENHA GERADA</small><strong>{generatedPassword}</strong><p>Copie somente a senha. As configurações ficam separadas para você consultar quando precisar.</p><Button className="primary-button" onClick={() => void copyText(generatedPassword, 'Senha')}><Copy size={16} /> Copiar somente a senha</Button></div> : <ResultBlocks text={result} onCopy={copyText} /> : qrResult ? <div className="qrcode-result-card"><div className="qrcode-preview"><img src={qrResult.url} alt="QR Code gerado" /></div><div className="qrcode-result-copy"><small>QR CODE PRONTO</small><h4>Seu código foi gerado</h4><p>{qrResult.value}</p><span>Cor escolhida: <i style={{ backgroundColor: qrResult.color }} /> {qrResult.color.toUpperCase()}</span><div className="qrcode-result-actions"><Button className="primary-button" onClick={() => void downloadQRCode(qrResult.url)}><Download size={16} /> Baixar PNG</Button><Button variant="outline" className="outline-button" onClick={() => void copyText(qrResult.value, 'Conteúdo')}><Copy size={16} /> Copiar conteúdo</Button></div></div></div> : <div className="instagram-result-grid">
          <section className="instagram-result-card"><div className="instagram-result-card-head"><div><small>TÍTULO DO POST</small><h4>{instagramResult!.title}</h4></div><Button variant="ghost" size="icon" onClick={() => void copyText(instagramResult!.title, 'Título')} aria-label="Copiar título"><Copy size={16} /></Button></div><button className="instagram-copy-link" onClick={() => void copyText(instagramResult!.title, 'Título')}><Copy size={14} /> Copiar título</button></section>
          <section className="instagram-result-card instagram-caption-card"><div className="instagram-result-card-head"><div><small>LEGENDA</small><p>{instagramResult!.caption}</p></div><Button variant="ghost" size="icon" onClick={() => void copyText(instagramResult!.caption, 'Legenda')} aria-label="Copiar legenda"><Copy size={16} /></Button></div><button className="instagram-copy-link" onClick={() => void copyText(instagramResult!.caption, 'Legenda')}><Copy size={14} /> Copiar legenda</button></section>
        </div>}
        <div className="workspace-result-actions"><Button className={`workspace-save-button ${saved ? 'saved' : ''}`} onClick={() => void saveResult()} disabled={saved}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Salvo na conta' : 'Salvar na conta'}</Button>{instagramResult && <Button variant="outline" className="outline-button" onClick={() => void copyText(`${instagramResult.title}\n\n${instagramResult.caption}`, 'Título e legenda')}><Copy size={16} /> Copiar tudo</Button>}<Button variant="ghost" onClick={() => setResult(null)}>Gerar novamente</Button></div>
      </div> : <form onSubmit={submit} className="workspace-generation-form"><div className="workspace-form-intro"><span className="workspace-form-step">01</span><p>{isQRCode ? `Este gerador consome ${tool.cost} créditos por código criado.` : 'Preencha os detalhes e a Orivexa prepara um conteúdo pronto para editar e publicar.'}</p></div>{tool.fields.map((field, index) => <label key={field}><span><b>0{index + 1}</b>{field}</span>{tool.id === 'gerador-senhas' && index === 0 ? <Input required type="number" min={8} max={64} value={values[field] ?? '16'} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder="Entre 8 e 64" /> : tool.id === 'gerador-senhas' && index > 0 ? <div className="workspace-choice-row">{['Sim', 'Não'].map((choice) => <button type="button" key={choice} className={values[field] === choice ? 'active' : ''} onClick={() => setValues({ ...values, [field]: choice })}>{choice}</button>)}</div> : tool.id === 'tradutor' && index === 1 ? <select required className="workspace-select" value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })}><option value="">Escolha o idioma de destino</option><option>Português (Brasil)</option><option>Inglês</option><option>Espanhol</option><option>Francês</option><option>Italiano</option><option>Alemão</option><option>Japonês</option><option>Coreano</option></select> : index === 0 && tool.id === 'contagem-regressiva' ? <input required type="datetime-local" value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} /> : index === 0 ? <textarea required rows={4} value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder={isInstagram && index === 0 ? 'Ex.: 5 hábitos para trabalhar melhor' : isQRCode ? 'Ex.: https://orivexa-ai.pages.dev' : 'Escreva com suas palavras...'} /> : isQRCode ? <input className="workspace-color-input" type="color" value={values[field] ?? '#000000'} onChange={(event) => setValues({ ...values, [field]: event.target.value })} aria-label="Escolher cor do QR Code" /> : <Input required value={values[field] ?? ''} onChange={(event) => setValues({ ...values, [field]: event.target.value })} placeholder={isInstagram && field === 'Tamanho da legenda' ? 'Ex.: curta, média ou até 1.000 caracteres' : 'Digite aqui'} />}</label>)}{error && <p className="workspace-error">{error}</p>}<div className="workspace-panel-actions"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" className="primary-button" disabled={isPending}>{isPending ? <><Loader2 size={16} className="animate-spin" /> {isQRCode ? 'Gerando...' : 'Gerando...'}</> : <><WandSparkles size={16} /> {isQRCode ? `Gerar QR Code (${tool.cost} créditos)` : 'Gerar com IA'}</>}</Button></div></form>}
>>>>>>> theirs
    </div>
  </section>;
}

export default function Workspace() {
  const { toolId } = useParams<{ toolId?: string }>();
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tudo");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(() => tools.find((tool) => tool.id === toolId) ?? null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [activeView, setActiveView] = useState("Todas as ferramentas");
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showSocialAd, setShowSocialAd] = useState(true);
  const [credits, setCredits] = useState(() => {
    if (typeof window === 'undefined') return 10;
    const stored = Number(localStorage.getItem(CREDIT_BALANCE_KEY));
    return Number.isFinite(stored) ? Math.max(0, Math.min(10, stored)) : 10;
  });

  useEffect(() => {
    let active = true;
    const loadFavorites = async () => {
      if (!user?.id) {
        setFavorites([]);
        setFavoritesLoading(false);
        return;
      }
      setFavoritesLoading(true);
      const { data, error } = await supabase.from("user_tool_favorites").select("tool_id").eq("user_id", user.id).limit(100);
      if (!active) return;
      if (error) {
        toast.error("Não foi possível carregar seus favoritos.");
        setFavorites([]);
      } else {
        setFavorites((data ?? []).map((item) => item.tool_id));
      }
      setFavoritesLoading(false);
    };
    void loadFavorites();
    return () => { active = false; };
  }, [user?.id]);

  const filteredTools = useMemo(() => tools.filter((tool) => { const matchesCategory = category === "Tudo" || tool.category === category; const matchesView = activeView !== "Favoritos" || favorites.includes(tool.id); const needle = query.toLocaleLowerCase("pt-BR"); return matchesCategory && matchesView && (!needle || `${tool.name} ${tool.description}`.toLocaleLowerCase("pt-BR").includes(needle)); }), [activeView, category, favorites, query]);

  const toggleFavorite = async (id: string) => {
    if (!user?.id) return;
    const wasFavorite = favorites.includes(id);
    const previous = favorites;
    setFavorites((current) => wasFavorite ? current.filter((item) => item !== id) : [...current, id]);
    const result = wasFavorite
      ? await supabase.from("user_tool_favorites").delete().eq("user_id", user.id).eq("tool_id", id)
      : await supabase.from("user_tool_favorites").insert({ user_id: user.id, tool_id: id });
    if (result.error) {
      setFavorites(previous);
      toast.error("Não foi possível atualizar este favorito.");
    }
  };

  const openTool = (tool: Tool) => { setSelectedTool(tool); navigate(`/workspace/${tool.id}`); };
  const closeTool = () => { setSelectedTool(null); if (toolId) navigate('/workspace'); };

  if (loading || !user) return <main className="workspace-loading"><div><Sparkles size={22} /><p>Preparando seu workspace...</p></div></main>;

  return <div className={`workspace-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
    <aside className={`workspace-sidebar ${mobileSidebar ? "open" : ""}`}>
      <div className="workspace-sidebar-top"><WorkspaceLogo /><button className="workspace-collapse" onClick={() => setSidebarCollapsed((value) => !value)} aria-label={sidebarCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}>{sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button><button className="workspace-close-sidebar" onClick={() => setMobileSidebar(false)} aria-label="Fechar menu"><X size={18} /></button></div>
      <div className="workspace-profile"><span>{user.name.slice(0, 1).toUpperCase()}</span><div><strong>{user.name.split(" ")[0] || "Criador"}</strong><small>Plano gratuito</small></div><ChevronRight size={15} /></div>
      <nav className="workspace-nav" aria-label="Workspace">
        <p>SEU ESPAÇO</p>
        <button className={activeView === "Todas as ferramentas" ? "active" : ""} onClick={() => { setActiveView("Todas as ferramentas"); setMobileSidebar(false); }}><Grid2X2 size={17} /> Todas as ferramentas</button>
        <button className={activeView === "Favoritos" ? "active" : ""} onClick={() => { setActiveView("Favoritos"); setMobileSidebar(false); }} disabled={favoritesLoading}><span className="workspace-nav-star">★</span> Favoritos <em>{favoritesLoading ? "…" : favorites.length}</em></button>
        <Link href="/workspace/salvos" className="workspace-nav-link"><Bookmark size={17} /> Salvos</Link>
        <Link href="/workspace/integracoes" className="workspace-nav-link"><Cable size={17} /> Integrações</Link>
        <button className="workspace-nav-disabled" disabled><History size={17} /> Histórico <small>Em breve</small></button>
        <p className="workspace-nav-divider">CONTA</p>
        <button className="workspace-nav-disabled" disabled><Settings2 size={17} /> Configurações <small>Em breve</small></button>
        <button className="workspace-nav-disabled" disabled><HelpCircle size={17} /> Ajuda <small>Em breve</small></button>
      </nav>
      <div className="workspace-sidebar-bottom">
        <div className="workspace-credit"><span><Zap size={14} /> Créditos disponíveis</span><strong>{credits} <small>/ 10</small></strong><div><i style={{ width: `${credits * 10}%` }} /></div><p>QR Code consome 2 créditos</p></div>
        <button className="workspace-logout" onClick={() => void logout()}><LogOut size={16} /> Sair da conta</button>
      </div>
    </aside>
    <div className="workspace-content">
      <header className="workspace-topbar">
        <button className="workspace-menu" onClick={() => setMobileSidebar(true)} aria-label="Abrir menu"><Menu size={20} /></button>
        <div className="workspace-breadcrumb"><Link href="/">Orivexa AI</Link><ChevronRight size={14} /><strong>Workspace</strong></div>
        <div className="workspace-topbar-actions"><div className="workspace-topbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar ferramenta" /><kbd>⌘ K</kbd></div><button className="workspace-topbar-logout" onClick={() => void logout()}><LogOut size={15} /> Sair</button><span className="workspace-topbar-avatar">{user.name.slice(0, 1).toUpperCase()}</span></div>
      </header>
      <main className={`workspace-main ${selectedTool ? "workspace-main-tool" : ""}`}>
        {selectedTool ? <GenerationPanel tool={selectedTool} onClose={closeTool} onCreditsUsed={(amount) => setCredits((current) => Math.max(0, current - amount))} /> : <>
          <section className="workspace-welcome"><div><span className="workspace-status"><i /> IA disponível</span><h1>Olá, {user.name.split(" ")[0] || "criador"}.<br /><span>O que vamos criar hoje?</span></h1><p>Escolha um ponto de partida e deixe a Orivexa organizar o próximo passo.</p></div><div className="workspace-welcome-art"><div><Sparkles size={20} /><span>IDEIAS EM<br />MOVIMENTO</span></div><b /><b /><b /></div></section>
          <section className="workspace-summary"><div><span>Seu espaço</span><strong>{tools.length} ferramentas</strong><small>para conteúdo, negócios e produtividade</small></div><div><span>Favoritos</span><strong>{favorites.length || "—"}</strong><small>atalhos salvos por você</small></div><div><span>Última atividade</span><strong>Comece agora</strong><small>seu histórico aparecerá aqui</small></div></section>
          <WorkspaceOverview favoriteCount={favorites.length} toolCount={tools.length} />
          <section className="workspace-catalog">
            <div className="workspace-catalog-heading"><div><p className="eyebrow">Catálogo Orivexa</p><h2>{activeView}</h2></div><span>{filteredTools.length} {filteredTools.length === 1 ? "ferramenta" : "ferramentas"}</span></div>
            <div className="workspace-filters"><div className="workspace-filter-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Encontre uma ferramenta..." /></div><div className="workspace-category-tabs">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
            {filteredTools.length ? <div className="workspace-tool-grid">{filteredTools.map((tool, index) => <Fragment key={tool.id}><ToolCard tool={tool} favorite={favorites.includes(tool.id)} onFavorite={() => void toggleFavorite(tool.id)} onSelect={() => openTool(tool)} />{index === 2 && <div className="workspace-grid-ad"><AdSlot format="banner-wide" /><AdSlot format="banner-mobile" /></div>}</Fragment>)}</div> : <div className="workspace-empty"><Sparkles size={22} /><h3>Nenhuma ferramenta encontrada</h3><p>Tente outro termo ou salve uma ferramenta nos favoritos para vê-la aqui.</p><button onClick={() => { setQuery(""); setCategory("Tudo"); setActiveView("Todas as ferramentas"); }}>Limpar filtros</button></div>}
          </section>
        </>}
      </main>
    </div>
    {!selectedTool && showSocialAd && <aside className="workspace-social-float" aria-label="Publicidade"><button className="workspace-social-close" onClick={() => setShowSocialAd(false)} aria-label="Fechar publicidade">×</button><AdSlot format="social" onVisibilityChange={setShowSocialAd} /></aside>}
  </div>;
}
