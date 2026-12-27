import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Check, Eye, EyeOff, LogOut, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "wouter";

const benefits = [
  "Gerações de IA com contexto e instruções em português",
  "Acesso ao catálogo completo de ferramentas",
  "Uma experiência simples para voltar e continuar criando",
];

export default function Account() {
  const { user, loading, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  if (loading) {
    return <main className="account-shell"><div className="account-card account-loading">Carregando sua conta...</div></main>;
  }

  if (user) {
    return (
      <main className="account-shell">
        <div className="account-card account-profile">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para a Prontiva</Link>
          <span className="account-icon"><Sparkles size={22} /></span>
          <p className="eyebrow">Conta ativa</p>
          <h1>Olá, {user.name.split(" ")[0] || "criador"}.</h1>
          <p className="account-lead">Seu perfil está salvo com segurança. Escolha uma ferramenta para começar.</p>
          <div className="account-summary">
            <div><span>Nome</span><strong>{user.name}</strong></div>
            <div><span>E-mail</span><strong>{user.email}</strong></div>
          </div>
          <div className="account-actions">
            <Link href="/" className="button-link primary-link">Explorar ferramentas</Link>
            <Button variant="outline" className="outline-button" onClick={() => void logout()}><LogOut size={16} /> Sair da conta</Button>
          </div>
        </div>
      </main>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setFormError(""); setMessage("");
    try {
      if (mode === "signup") {
        if (password.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name.trim() || undefined } },
        });
        if (error) throw error;
        if (!data.session) setMessage("Conta criada. Confira seu e-mail para confirmar o cadastro.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Não foi possível concluir. Tente novamente.");
    } finally { setBusy(false); }
  };

  const googleLogin = async () => {
    setBusy(true); setFormError("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/conta` },
    });
    if (error) { setFormError(error.message); setBusy(false); }
  };

  return (
    <main className="account-shell">
      <div className="account-layout">
        <section className="account-intro">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para o início</Link>
          <Link href="/" className="account-brand"><span className="account-brand-mark"><Sparkles size={17} /></span><strong>prontiva<span>.ai</span></strong></Link>
          <div className="account-visual-copy">
            <p className="eyebrow">Seu espaço de criação</p>
            <h1>Ideias claras.<br /><span>Próximos passos.</span></h1>
            <p className="account-lead">Entre para transformar intenção em movimento com ferramentas de IA feitas para o seu ritmo.</p>
          </div>
          <div className="account-signal"><span></span><p><strong>Prontiva AI Workspace</strong>Um lugar simples para pensar, criar e avançar.</p></div>
          <ul className="account-benefits">{benefits.map((benefit) => <li key={benefit}><Check size={17} /> {benefit}</li>)}</ul>
        </section>
        <section className="account-card">
          <div className="auth-tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Entrar</button>
            <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Criar conta</button>
          </div>
          <p className="eyebrow">{mode === "login" ? "Acesse seu espaço" : "Comece gratuitamente"}</p>
          <h2>{mode === "login" ? "Bem-vindo de volta." : "Crie seu perfil Prontiva."}</h2>
          <p className="account-copy">Use seu e-mail ou continue com Google. Seus dados ficam vinculados ao seu perfil.</p>
          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos chamar você?" required /></label>}
            <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" required /></label>
            <label>Senha<div className="password-field"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo de 6 caracteres" required minLength={6} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Mostrar senha">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {formError && <p className="auth-error">{formError}</p>}
            {message && <p className="auth-success">{message}</p>}
            <Button type="submit" className="provider-button primary-provider" disabled={busy}>{busy ? "Aguarde..." : mode === "login" ? "Entrar com e-mail" : "Criar minha conta"}</Button>
          </form>
          <div className="auth-divider"><span>ou</span></div>
          <Button variant="outline" className="provider-button google-provider" onClick={() => void googleLogin()} disabled={busy}><span className="google-mark">G</span> Continuar com Google</Button>
          <p className="account-legal">Ao continuar, você concorda com os termos de uso e a política de privacidade da Prontiva AI.</p>
        </section>
      </div>
    </main>
  );
}
