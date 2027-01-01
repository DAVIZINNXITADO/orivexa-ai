import { ArrowRight, Bookmark, Cable, Clock3, Plus, Sparkles, Star } from "lucide-react";
import { Link } from "wouter";

type WorkspaceOverviewProps = { favoriteCount: number; toolCount: number };

export default function WorkspaceOverview({ favoriteCount, toolCount }: WorkspaceOverviewProps) {
  return <section className="workspace-overview" aria-label="Visão geral do workspace">
    <div className="workspace-overview-main">
      <div className="workspace-overview-kicker"><span><Sparkles size={13} /> Cockpit de criação</span><i>Workspace pessoal</i></div>
      <h2>Uma ideia por vez.<br /><span>Um fluxo inteiro no lugar.</span></h2>
      <p>Comece uma criação, retome um resultado salvo ou conecte suas ferramentas para trabalhar com menos troca de abas.</p>
      <div className="workspace-overview-actions"><Link href="/workspace" className="workspace-overview-primary"><Plus size={16} /> Nova criação <ArrowRight size={14} /></Link><Link href="/workspace/salvos" className="workspace-overview-secondary"><Bookmark size={15} /> Ver salvos</Link></div>
    </div>
    <div className="workspace-overview-side">
      <div className="workspace-overview-side-head"><div><small>SEU FLUXO</small><strong>Pronto para avançar</strong></div><span><Clock3 size={15} /> agora</span></div>
      <div className="workspace-overview-progress"><i /><i /><i /></div>
      <div className="workspace-overview-stats"><div><strong>{toolCount}</strong><span>ferramentas</span></div><div><strong>{favoriteCount}</strong><span>favoritos</span></div><div><strong><Cable size={17} /></strong><span>conexões</span></div></div>
      <Link href="/workspace/integracoes" className="workspace-overview-link">Explorar integrações <ArrowRight size={14} /></Link>
    </div>
  </section>;
}
