import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import CookieConsent from "./components/CookieConsent";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Account from "./pages/Account";
import Home from "./pages/Home";
import NewYear from "./pages/NewYear";
import Workspace from "./pages/Workspace";
import Dashboard from "./pages/Dashboard";
import { trackEvent } from "./lib/analytics";
import { useLocation } from "wouter";
import Legal from "./pages/Legal";
import SavedResults from "./pages/SavedResults";
import Integrations from "./pages/Integrations";
import CountdownPage from "./pages/CountdownPage";

function Router() {
  const [location] = useLocation();

  useEffect(() => {
    trackEvent({ type: "page_view", path: location });
  }, [location]);

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ano-novo" component={NewYear} />
      <Route path="/cronometro" component={CountdownPage} />
      <Route path="/workspace" component={Workspace} />
      <Route path="/workspace/salvos" component={SavedResults} />
      <Route path="/workspace/integracoes" component={Integrations} />
      <Route path="/workspace/:toolId" component={Workspace} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/analytics" component={Dashboard} />
      <Route path="/login" component={Account} />
      <Route path="/conta" component={Account} />
      <Route path="/privacidade"><Legal kind="privacidade" /></Route>
      <Route path="/termos"><Legal kind="termos" /></Route>
      <Route path="/cookies"><Legal kind="cookies" /></Route>
      <Route path="/seguranca"><Legal kind="seguranca" /></Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieConsent />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
