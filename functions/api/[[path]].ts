const SUPABASE_URL = "https://fihgpapmdlyhuokmfrez.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_7ViQoU8Kw6J7WzDtClOcLg_3aF_xgmM";
const CLOUDFLARE_ACCOUNT_ID = "3a19421a079f911a96ee70187026037d";
const MODEL = "@cf/zai-org/glm-4.7-flash";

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
};

type Env = { CF_AI_API_TOKEN?: string; SUPABASE_SERVICE_ROLE_KEY?: string };
type GenerateInput = { toolId?: unknown; prompt?: unknown; context?: unknown };

type AiResult = {
  response?: unknown;
  choices?: Array<{ message?: { content?: unknown } }>;
  usage?: { prompt_tokens?: unknown; completion_tokens?: unknown; total_tokens?: unknown };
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

async function getAuthenticatedUserId(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, authorization },
  });
  if (!response.ok) return null;
  const user = await response.json() as { id?: unknown };
  return typeof user.id === "string" ? user.id : null;
}

async function recordAiUsage(input: {
  env: Env;
  userId: string;
  tool: string;
  model: string;
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}) {
  if (!input.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error("[Analytics] ai_usage_not_configured");
    return;
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/record_ai_usage`, {
      method: "POST",
      headers: {
        apikey: input.env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${input.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        p_user_id: input.userId,
        p_tool: input.tool,
        p_prompt_tokens: input.usage.prompt_tokens,
        p_completion_tokens: input.usage.completion_tokens,
        p_total_tokens: input.usage.total_tokens,
        p_model: input.model,
      }),
    });
    if (!response.ok) console.error(`[Analytics] ai_usage_write_failed (${response.status})`);
  } catch (error) {
    console.error("[Analytics] ai_usage_write_failed", error instanceof Error ? error.name : "unknown");
  }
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
	        { role: "system", content: `Você é a Orivexa AI, uma assistente brasileira prática, criativa e confiável. Responda em português do Brasil. Não invente dados, clientes, estatísticas ou especificações. Seja direta e entregue algo que possa ser usado ou editado. Use texto puro, títulos curtos e blocos separados por linhas. Separe alternativas com os marcadores PROPOSTA 1, PROPOSTA 2 e assim por diante. Não use markdown, asteriscos, hashtags, cercas de código ou caracteres decorativos. ${instruction}` },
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
	  const usage = payload.result?.usage ?? payload.usage;
	  const promptTokens = typeof usage?.prompt_tokens === "number" ? usage.prompt_tokens : 0;
	  const completionTokens = typeof usage?.completion_tokens === "number" ? usage.completion_tokens : 0;
	  const totalTokens = typeof usage?.total_tokens === "number" ? usage.total_tokens : promptTokens + completionTokens;
	  return {
	    text,
	    model: MODEL,
	    usage: { prompt_tokens: promptTokens, completion_tokens: completionTokens, total_tokens: totalTokens },
	  };
}

export const onRequest = async ({ request, env }: { request: Request; env: Env }) => {
  const url = new URL(request.url);
  const direct = url.pathname === "/api/ai/generate";
  const trpc = url.pathname === "/api/trpc/tools.generate";
  if (!direct && !trpc) {
    return json({ error: "Not found" }, { status: 404 });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, { status: 405 });
  const batch = url.searchParams.get("batch") === "1";
  const userId = await getAuthenticatedUserId(request);
  if (!userId) return trpcError("Please login (10001)", "UNAUTHORIZED", 401);

  try {
    const body = await request.json();
    const inputParam = url.searchParams.get("input");
    const envelope = inputParam ? JSON.parse(inputParam)?.["0"] : batch ? body?.["0"] : body;
    const input = direct ? body : envelope?.json ?? envelope ?? {};
    const result = await generate(input, env);
    const toolId = typeof input?.toolId === "string" ? input.toolId : "unknown";
    await recordAiUsage({ env, userId, tool: toolId, model: MODEL, usage: result.usage });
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
