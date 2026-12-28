const SUPABASE_URL = "https://fihgpapmdlyhuokmfrez.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_7ViQoU8Kw6J7WzDtClOcLg_3aF_xgmM";
const CLOUDFLARE_ACCOUNT_ID = "3a19421a079f911a96ee70187026037d";
const MODEL = "@cf/zai-org/glm-4.7-flash";

const TOOL_INSTRUCTIONS: Record<string, string> = {
  legendas: "Escreva legendas para Instagram com gancho inicial, desenvolvimento natural e uma chamada para ação adequada. Ofereça uma única versão bem acabada.",
  videos: "Crie ideias de vídeos com título, gancho, formato e uma breve descrição prática para execução.",
  nomes: "Sugira nomes de empresas memoráveis, fáceis de pronunciar em português e acompanhados de uma justificativa curta.",
  produtos: "Escreva uma descrição de produto clara, persuasiva e honesta, destacando benefícios sem inventar especificações.",
  profissionais: "Redija uma mensagem profissional cordial, objetiva e adequada ao contexto informado.",
  textos: "Escreva um texto claro, natural e bem estruturado de acordo com o objetivo informado.",
  titulos: "Sugira títulos chamativos, específicos e honestos para o conteúdo informado.",
  assistente: "Ajude a organizar a situação em próximos passos objetivos, fazendo no máximo uma pergunta se faltar contexto essencial.",
  negocios: "Sugira ideias de negócio realistas conectadas ao contexto informado, com público, problema e primeiro experimento.",
  roteiros: "Crie um roteiro de vídeo com abertura, desenvolvimento, encerramento e indicações de fala ou cena.",
};

type Env = { CF_AI_API_TOKEN?: string };
type GenerateInput = { toolId?: unknown; prompt?: unknown; context?: unknown };

type AiResult = {
  response?: unknown;
  choices?: Array<{ message?: { content?: unknown } }>;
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
	        { role: "system", content: `Você é a Orivexa AI, uma assistente brasileira prática, criativa e confiável. Responda em português do Brasil. Não invente dados, clientes, estatísticas ou especificações. Seja direta e entregue algo que possa ser usado ou editado. Use texto puro, títulos curtos e blocos separados por linhas. Não use markdown, asteriscos, hashtags, cercas de código ou caracteres decorativos. ${instruction}` },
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
  return { text, model: MODEL };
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
