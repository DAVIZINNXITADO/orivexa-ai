import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, LogOut, Mail, Sparkles } from "lucide-react";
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

  const resetPassword = async () => {
    if (!email) { setFormError("Digite seu e-mail para receber o link de recuperação."); return; }
    setBusy(true); setFormError(""); setMessage("");
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/login` });
    if (error) setFormError(error.message);
    else setMessage("Enviamos um link de recuperação para seu e-mail.");
    setBusy(false);
  };

  if (loading) {
    return <main className="account-shell"><div className="account-card account-loading">Carregando sua conta...</div></main>;
  }

  if (user) {
    return (
      <main className="account-shell">
        <div className="account-card account-profile">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para a Orivexa</Link>
          <span className="account-icon"><img src="/orivexa-icon.png" alt="" /></span>
          <p className="eyebrow">Conta ativa</p>
          <h1>Olá, {user.name.split(" ")[0] || "criador"}.</h1>
          <p className="account-lead">Seu perfil está salvo com segurança. Abra seu workspace para continuar criando.</p>
          <div className="account-summary">
            <div><span>Nome</span><strong>{user.name}</strong></div>
            <div><span>E-mail</span><strong>{user.email}</strong></div>
          </div>
          <div className="account-actions">
            <Link href="/workspace" className="button-link primary-link">Abrir workspace</Link>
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
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (error) { setFormError(error.message); setBusy(false); }
  };

  return (
    <main className="account-shell">
      <div className="account-layout">
        <section className="account-intro">
          <Link href="/" className="account-back"><ArrowLeft size={16} /> Voltar para o início</Link>
          <Link href="/" className="account-brand"><span className="account-brand-mark"><img src="/orivexa-icon.png" alt="" /></span><strong>orivexa<span>.ai</span></strong></Link>
          <div className="account-visual-copy">
            <p className="eyebrow">Seu espaço de criação</p>
            <h1>Ideias claras.<br /><span>Próximos passos.</span></h1>
            <p className="account-lead">Entre para transformar intenção em movimento com ferramentas de IA feitas para o seu ritmo.</p>
          </div>
          <div className="account-signal"><span></span><p><strong>Orivexa AI Workspace</strong>Um lugar simples para pensar, criar e avançar.</p></div>
          <ul className="account-benefits">{benefits.map((benefit) => <li key={benefit}><Check size={17} /> {benefit}</li>)}</ul>
        </section>
        <section className="account-card">
          <Button variant="outline" className="provider-button google-provider google-primary" onClick={() => void googleLogin()} disabled={busy}>
            <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.35 12.27c0-.73-.06-1.44-.19-2.12H12v4.01h5.24a4.48 4.48 0 0 1-1.94 2.94v2.44h3.14c1.84-1.7 2.91-4.2 2.91-7.27Z"/><path fill="#34A853" d="M12 21.72c2.63 0 4.84-.87 6.45-2.36l-3.14-2.44c-.87.58-1.98.92-3.31.92-2.54 0-4.7-1.72-5.47-4.03H3.28v2.52A9.74 9.74 0 0 0 12 21.72Z"/><path fill="#FBBC05" d="M6.53 13.81A5.85 5.85 0 0 1 6.22 12c0-.63.11-1.24.31-1.81V7.67H3.28A9.74 9.74 0 0 0 2.25 12c0 1.57.38 3.05 1.03 4.33l3.25-2.52Z"/><path fill="#EA4335" d="M12 6.16c1.43 0 2.71.49 3.72 1.46l2.79-2.79C16.84 3.24 14.63 2.28 12 2.28a9.74 9.74 0 0 0-8.72 5.39l3.25 2.52c.77-2.31 2.93-4.03 5.47-4.03Z"/></svg>
            <span>Continuar com Google</span><span className="button-arrow">↗</span>
          </Button>
          <div className="auth-divider"><span>ou use seu e-mail</span></div>
          <div className="auth-tabs" data-mode={mode} role="tablist" aria-label="Acesso à conta">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Entrar</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Criar conta</button>
          </div>
          <div className="auth-mode-content" key={mode}>
            <p className="eyebrow">{mode === "login" ? "Acesse seu espaço" : "Comece gratuitamente"}</p>
            <h2>{mode === "login" ? "Bem-vindo de volta." : "Crie seu perfil Orivexa."}</h2>
            <p className="account-copy">{mode === "login" ? "Entre para continuar suas ideias de onde parou." : "Crie seu perfil e tenha suas ferramentas sempre por perto."}</p>
            <form className="auth-form" onSubmit={submit}>
              {mode === "signup" && <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como podemos chamar você?" required /></label>}
              <label>E-mail<div className="auth-input-wrap"><Mail size={20} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seuemail@exemplo.com" required /></div></label>
              <label>Senha<div className="auth-input-wrap password-field"><KeyRound size={20} /><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Digite sua senha" required minLength={6} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label="Mostrar senha">{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div></label>
              {mode === "login" && <button type="button" className="forgot-password" onClick={() => void resetPassword()}>Esqueci minha senha</button>}
              {formError && <p className="auth-error">{formError}</p>}
              {message && <p className="auth-success">{message}</p>}
              <Button type="submit" className="provider-button primary-provider" disabled={busy}>{busy ? "Aguarde..." : mode === "login" ? "Entrar na minha conta" : "Criar minha conta"}<span className="button-arrow">→</span></Button>
            </form>
          </div>
          <p className="account-legal">Ao continuar, você concorda com os termos de uso e a política de privacidade da Orivexa AI.</p>
        </section>
      </div>
    </main>
  );
}
