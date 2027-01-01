import { Bookmark, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";

export default function SavedResults() {
  const { user, loading } = useAuth({ redirectOnUnauthenticated: true, redirectPath: "/login" });
  const [items, setItems] = useState<Array<{ id: string; title: string; tool_id: string; content: unknown; created_at: string }>>([]);
  const [busy, setBusy] = useState(true);
  useEffect(() => { if (!user) return; void supabase.from("saved_results").select("id,title,tool_id,content,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50).then(({ data }) => { setItems((data ?? []) as typeof items); setBusy(false); }); }, [user]);
  const remove = async (id: string) => { if (!user) return; await supabase.from("saved_results").delete().eq("id", id).eq("user_id", user.id); setItems((current) => current.filter((item) => item.id !== id)); };
  if (loading || !user) return <main className="workspace-loading"><div><Bookmark size={22} /><p>Carregando sua biblioteca...</p></div></main>;
  return <main className="saved-page"><header className="saved-header"><Link href="/workspace" className="workspace-logo"><span className="brand-mark"><img src="/orivexa-icon.png" alt="" /></span><span className="brand-wordmark">orivexa<span>.ai</span></span></Link><Link href="/workspace" className="saved-back">Voltar ao workspace</Link></header><section className="saved-content"><p className="eyebrow">Sua biblioteca</p><h1>Itens salvos</h1><p className="saved-lead">Tudo que você salvar fica ligado à sua conta e pode ser acessado novamente em qualquer dispositivo.</p>{busy ? <div className="saved-empty">Carregando resultados...</div> : items.length === 0 ? <div className="saved-empty"><Bookmark size={24} /><h2>Nada salvo ainda</h2><p>Gere algo no workspace e toque em “Salvar na conta”.</p><Link href="/workspace" className="button-link primary-link">Explorar ferramentas</Link></div> : <div className="saved-grid">{items.map((item) => <article className="saved-card" key={item.id}><div className="saved-card-head"><div><small>{item.tool_id}</small><h2>{item.title}</h2></div><button onClick={() => void remove(item.id)} aria-label="Remover item salvo"><Trash2 size={16} /></button></div><pre>{typeof item.content === "string" ? item.content : JSON.stringify(item.content, null, 2)}</pre><time>{new Date(item.created_at).toLocaleString("pt-BR")}</time></article>)}</div>}</section></main>;
}
