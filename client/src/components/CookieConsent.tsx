import { useEffect, useState } from "react";
import { Link } from "wouter";

const CONSENT_KEY = "orivexa.cookie-consent.v1";

type Consent = { necessary: true; analytics: boolean; advertising: boolean };

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) setVisible(true);
    else {
      try { const parsed = JSON.parse(stored) as Consent; setAnalytics(Boolean(parsed.analytics)); setAdvertising(Boolean(parsed.advertising)); } catch { localStorage.removeItem(CONSENT_KEY); setVisible(true); }
    }
  }, []);

  const save = (nextAnalytics: boolean, nextAdvertising: boolean) => {
    const consent: Consent = { necessary: true, analytics: nextAnalytics, advertising: nextAdvertising };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    document.cookie = `orivexa_consent=${encodeURIComponent(JSON.stringify(consent))}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
    setVisible(false);
  };
  if (!visible) return null;
  return <aside className="cookie-consent" role="dialog" aria-labelledby="cookie-title"><div className="cookie-consent-copy"><span className="new-year-kicker">Preferências de privacidade</span><h2 id="cookie-title">Podemos usar cookies?</h2><p>Usamos cookies para manter o site funcionando e entender, de forma geral, como melhorar sua experiência. Você escolhe o que prefere.</p>{showOptions && <div className="cookie-options"><label><input type="checkbox" checked disabled /> Necessários</label><label><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} /> Análise de uso</label><label><input type="checkbox" checked={advertising} onChange={(event) => setAdvertising(event.target.checked)} /> Publicidade</label></div>}<Link href="/cookies" className="cookie-policy">Saiba mais sobre cookies</Link></div><div className="cookie-actions"><button className="cookie-secondary" onClick={() => setShowOptions((value) => !value)}>{showOptions ? "Fechar" : "Preferências"}</button><button className="cookie-secondary" onClick={() => save(false, false)}>Somente necessários</button><button className="cookie-primary" onClick={() => save(showOptions ? analytics : true, showOptions ? advertising : true)}>Aceitar</button></div></aside>;
}
