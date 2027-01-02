import { ArrowRight, Copy, Share2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

function formatPart(value: number, singular: string, plural = `${singular}s`) {
  return `${String(value).padStart(2, "0")} ${value === 1 ? singular : plural}`;
}

export default function CountdownPage() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const target = params.get("data") ?? "";
  const title = params.get("titulo")?.trim() || "Meu evento";
  const color = params.get("cor") || "#287be8";
  const layout = params.get("layout") || "Aurora";
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const difference = new Date(target).getTime() - now;
  const totalSeconds = Number.isNaN(new Date(target).getTime()) ? 0 : Math.floor(Math.abs(difference) / 1000);
  const values = {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
  const shareUrl = window.location.href;
  const share = async () => {
    const message = `Veja minha contagem regressiva para ${title} no Orivexa AI:`;
    try {
      if (typeof navigator.share === "function") await navigator.share({ title, text: message, url: shareUrl });
      else await navigator.clipboard.writeText(`${message}\n${shareUrl}`);
      toast.success("Link da página copiado para compartilhar");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Não foi possível compartilhar agora.");
    }
  };

  return <main className={`countdown-page countdown-${layout.toLowerCase()}`} style={{ "--countdown-accent": color } as React.CSSProperties}>
    <div className="countdown-glow countdown-glow-one" />
    <div className="countdown-glow countdown-glow-two" />
    <header className="countdown-header"><Link href="/" className="countdown-brand"><span><Sparkles size={15} /></span> orivexa<span>.ai</span></Link><button type="button" className="countdown-share-button" onClick={() => void share()}><Share2 size={15} /> Compartilhar</button></header>
    <section className="countdown-stage"><p className="countdown-kicker">UMA PÁGINA CRIADA NO ORIVEXA AI</p><h1>{title}</h1><p className="countdown-state">{difference >= 0 ? "Falta pouco para este momento" : "Este momento já aconteceu"}</p><div className="countdown-digits">{[[values.days, "dias", "dia"], [values.hours, "horas", "hora"], [values.minutes, "minutos", "minuto"], [values.seconds, "segundos", "segundo"]].map(([value, plural, singular]) => <div className="countdown-digit" key={String(plural)}><strong>{String(value).padStart(2, "0")}</strong><span>{formatPart(Number(value), String(singular), String(plural))}</span></div>)}</div><div className="countdown-actions"><button type="button" className="countdown-primary" onClick={() => void share()}><Share2 size={16} /> Compartilhar página</button><button type="button" className="countdown-secondary" onClick={() => void navigator.clipboard.writeText(shareUrl).then(() => toast.success("Link copiado"))}><Copy size={16} /> Copiar link</button></div></section>
    <footer className="countdown-footer"><span>Feito com Orivexa AI</span><Link href="/workspace/contagem-regressiva">Criar meu cronômetro <ArrowRight size={14} /></Link></footer>
  </main>;
}
