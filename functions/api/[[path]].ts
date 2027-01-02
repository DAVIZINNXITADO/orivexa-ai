const SUPABASE_URL = "https://fihgpapmdlyhuokmfrez.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_7ViQoU8Kw6J7WzDtClOcLg_3aF_xgmM";
const CLOUDFLARE_ACCOUNT_ID = "3a19421a079f911a96ee70187026037d";
const MODEL = "@cf/zai-org/glm-4.7-flash";
const CURRENT_YEAR = 2027;

const TOOL_INSTRUCTIONS: Record<string, string> = {
	  legendas: "Crie 3 opções de legenda para Instagram, cada uma com título/gancho, legenda completa e chamada para ação.",
	  videos: "Crie 5 ideias de vídeos diferentes, cada uma com título, gancho, formato e descrição prática.",
	  nomes: "Sugira 5 nomes de empresas diferentes, fáceis de pronunciar em português, cada um com justificativa curta.",
	  produtos: "Crie 3 versões de descrição de produto: direta, persuasiva e premium, sem inventar especificações.",
	  profissionais: "Crie 3 versões de mensagem profissional: cordial, objetiva e mais firme, adequadas ao contexto.",
	  textos: "Crie 3 versões do texto solicitado, variando ângulo e tom, todas claras e prontas para editar.",
	  titulos: "Sugira 7 títulos diferentes, específicos e honestos, variando entre curiosidade, benefício e autoridade.",
	  assistente: "Ofereça 3 caminhos possíveis para a situação, com próximos passos objetivos e uma recomendação final.",
	  negocios: "Sugira 5 ideias de negócio realistas, cada uma com público, problema, proposta e primeiro experimento.",
	  roteiros: "Crie 3 opções de roteiro diferentes, cada uma com abertura, desenvolvimento, encerramento e indicações de cena.",
  tradutor: "Traduza o texto integralmente para o idioma de destino informado. Preserve sentido, nomes próprios, formatação e tom. Entregue apenas a tradução, sem explicações ou prefácios.",
};

type Env = { CF_AI_API_TOKEN?: string; ADSTERRA_API_KEY?: string };
type GenerateInput = { toolId?: unknown; prompt?: unknown; context?: unknown };

type AiResult = {
  response?: unknown;
  choices?: Array<{ message?: { content?: unknown } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
};

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: { "content-type": "application/json; charset=utf-8", ...(init?.headers ?? {}) },
  });
}

function trpcError(message: string, code: string, status: number) {
  const error = { error: { json: { message, code: status === 401 ? -32001 : -32603, data: { code, httpStatus: status } } } };
  return json(error, { status });
}

async function getAdsterraStats(request: Request, env: Env) {
  if (!env.ADSTERRA_API_KEY) return json({ configured: false, message: "Adsterra API não configurada." }, { status: 503 });
  const incoming = new URL(request.url);
  const startDate = incoming.searchParams.get("start_date") || new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const finishDate = incoming.searchParams.get("finish_date") || new Date().toISOString().slice(0, 10);
  const endpoint = new URL("https://api3.adsterratools.com/publisher/stats.json");
  endpoint.searchParams.set("start_date", startDate);
  endpoint.searchParams.set("finish_date", finishDate);
  endpoint.searchParams.set("group_by", "date");
  const response = await fetch(endpoint, { headers: { Accept: "application/json", "X-API-Key": env.ADSTERRA_API_KEY } });
  if (!response.ok) return json({ configured: true, message: `Adsterra respondeu HTTP ${response.status}.` }, { status: 502 });
  return json({ configured: true, source: "adsterra", startDate, finishDate, data: await response.json() });
}

async function isAuthenticated(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return false;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, authorization },
  });
  return response.ok;
}

async function generate(input: GenerateInput, env: Env) {
  const toolId = typeof input.toolId === "string" ? input.toolId : "";
  const prompt = typeof input.prompt === "string" ? input.prompt.trim().slice(0, 4000) : "";
  const context = typeof input.context === "string" ? input.context.trim().slice(0, 1000) : "";
  const instruction = TOOL_INSTRUCTIONS[toolId];
  if (!instruction) throw new Error("Ferramenta não reconhecida.");
  if (prompt.length < 3) throw new Error("Descreva um pouco melhor o que você precisa.");
  if (!env.CF_AI_API_TOKEN) throw new Error("Workers AI não configurado.");

	  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`;
  const headers = { "content-type": "application/json", authorization: `Bearer ${env.CF_AI_API_TOKEN}` };
  const requestBody = {
      messages: [
        { role: "system", content: `Você é a Orivexa AI, uma assistente brasileira prática, criativa e confiável. Estamos em ${CURRENT_YEAR}. Responda em português do Brasil e nunca trate anos anteriores como o ano atual. Leia todos os campos nomeados do pedido e não ignore detalhes, tamanho, idioma, público ou formato. Se um campo estiver vazio, não invente informação: faça uma escolha neutra e explícita. Entregue conteúdo final pronto para copiar, sem introduções como aqui estão, sem despedidas, sem markdown, asteriscos, hashtags, cercas de código, caracteres decorativos ou rótulos como OPÇÃO 1, OPÇÃO 2 e Resultado; a interface cria os blocos e botões. Use títulos curtos, linguagem natural, variedade real entre alternativas e blocos separados por linhas. ${instruction}` },
        { role: "user", content: `Pedido principal:\n${prompt}${context ? `\n\nContexto adicional:\n${context}` : ""}` },
      ],
      temperature: 0.7,
      max_completion_tokens: 1200,
      chat_template_kwargs: { enable_thinking: false },
  };
	  let response = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(requestBody) });
	  let rawPayload = await response.text();
	  if (!response.ok) {
	    const simplePrompt = `${requestBody.messages[0].content}\n\n${requestBody.messages[1].content}`;
	    response = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ prompt: simplePrompt, max_completion_tokens: 1200, chat_template_kwargs: { enable_thinking: false } }) } );
	    rawPayload = await response.text();
	    if (!response.ok) {
	      let providerCode = "unknown";
	      try {
	        const parsed = JSON.parse(rawPayload) as { errors?: Array<{ code?: unknown }> };
        providerCode = typeof parsed.errors?.[0]?.code === "number" ? String(parsed.errors[0].code) : providerCode;
      } catch {
        // Mantém um diagnóstico seguro mesmo quando o provedor não retorna JSON.
      }
      throw new Error(`workers_ai_http_${response.status}_${providerCode}`);
	    }
	  }
  const payload = JSON.parse(rawPayload) as { result?: AiResult } & AiResult;
  const directText = typeof payload.result?.response === "string" ? payload.result.response : "";
  const chatText = typeof payload.choices?.[0]?.message?.content === "string" ? payload.choices[0].message.content : "";
  const nestedChatText = typeof payload.result?.choices?.[0]?.message?.content === "string" ? payload.result.choices[0].message.content : "";
  const text = (directText || chatText || nestedChatText).trim();
  if (!text) throw new Error("empty_workers_ai_response");
  return { text, model: MODEL, usage: payload.usage ?? payload.result?.usage };
}

export const onRequest = async ({ request, env }: { request: Request; env: Env }) => {
  const url = new URL(request.url);
  const direct = url.pathname === "/api/ai/generate";
  const trpc = url.pathname === "/api/trpc/tools.generate";
  const adsterra = url.pathname === "/api/adsterra/stats";
  if (adsterra) {
    if (request.method !== "GET") return json({ error: "Method not allowed" }, { status: 405 });
    if (!(await isAuthenticated(request))) return trpcError("Please login (10001)", "UNAUTHORIZED", 401);
    return getAdsterraStats(request, env);
  }
  if (!direct && !trpc) {
    return json({ error: "Not found" }, { status: 404 });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, { status: 405 });
  const batch = url.searchParams.get("batch") === "1";
  if (!(await isAuthenticated(request))) return trpcError("Please login (10001)", "UNAUTHORIZED", 401);

  try {
    const body = await request.json();
    const inputParam = url.searchParams.get("input");
    const envelope = inputParam ? JSON.parse(inputParam)?.["0"] : batch ? body?.["0"] : body;
    const result = await generate(direct ? body : envelope?.json ?? envelope ?? {}, env);
    if (direct) return json(result);
    const response = { result: { data: { json: result } } };
    return json(response);
  } catch (error) {
    console.error("[AI] generation_failed", error instanceof Error ? error.message : "unknown");
	    const detail = error instanceof Error ? error.message : "unknown";
    if (direct) return json({ message: `A geração não ficou disponível agora. Código: ${detail}`, detail }, { status: 500 });
    return trpcError("A geração não ficou disponível agora. Tente novamente em instantes.", "INTERNAL_SERVER_ERROR", 500);
  }
};
