import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowLeft, Check, Github, LogOut, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "wouter";

const benefits = [
  "Gerações de IA com contexto e instruções em português",
  "Acesso ao catálogo completo de ferramentas",
  "Uma experiência simples para voltar e continuar criando",
];

export default function Account() {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <main className="account-shell">
        <div className="account-card account-loading">Carregando sua conta...</div>
      </main>
    );
  }

  if (user) {
    return (
      <main className="account-shell">
        <div className="account-card account-profile">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para a Prontiva</Link>
          <span className="account-icon"><Sparkles size={22} /></span>
          <p className="eyebrow">Conta ativa</p>
          <h1>Olá, {user.name?.split(" ")[0] ?? "criador"}.</h1>
          <p className="account-lead">Sua conta está pronta. Escolha uma ferramenta na página inicial para começar uma geração.</p>
          <div className="account-summary">
            <div><span>Nome</span><strong>{user.name || "Usuário Prontiva"}</strong></div>
            <div><span>Acesso</span><strong>Conta autenticada</strong></div>
          </div>
          <div className="account-actions">
            <Link href="/" className="button-link primary-link">Explorar ferramentas</Link>
            <Button variant="outline" className="outline-button" onClick={() => logout()}><LogOut size={16} /> Sair da conta</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="account-shell">
      <div className="account-layout">
        <section className="account-intro">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para a Prontiva</Link>
          <span className="account-icon"><Sparkles size={22} /></span>
          <p className="eyebrow">Sua área Prontiva</p>
          <h1>Entre para transformar intenção em movimento.</h1>
          <p className="account-lead">Crie ou acesse sua conta para usar as ferramentas de IA com segurança e continuar de onde parou.</p>
          <ul className="account-benefits">
            {benefits.map((benefit) => <li key={benefit}><Check size={17} /> {benefit}</li>)}
          </ul>
        </section>
        <section className="account-card">
          <p className="eyebrow">Entrar ou criar conta</p>
          <h2>Comece em poucos segundos.</h2>
          <p className="account-copy">A Prontiva usa a autenticação segura da plataforma. Não criamos nem armazenamos senhas no site.</p>
          <div className="provider-actions">
            <Button className="provider-button primary-provider" onClick={() => startLogin("manus")}><ShieldCheck size={17} /> Continuar com Manus</Button>
            <Button variant="outline" className="provider-button" onClick={() => startLogin("google")}><Mail size={17} /> Continuar com Google</Button>
            <div className="provider-row">
              <Button variant="outline" className="provider-button" onClick={() => startLogin("microsoft")}>Microsoft</Button>
              <Button variant="outline" className="provider-button" onClick={() => startLogin("github")}><Github size={16} /> GitHub</Button>
            </div>
          </div>
          <p className="account-legal">Ao continuar, você concorda com os termos de uso e a política de privacidade da Prontiva AI.</p>
        </section>
      </div>
    </main>
  );
}
