import { TRPCError } from "@trpc/server";
import { ENV } from "./_core/env";

const MODEL = "llama-3.1-8b-instant";
const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 45_000;
const CURRENT_YEAR = 2027;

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

type GroqResponse = {
  choices?: Array<{ message?: { content?: unknown } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
};

function clean(value: string, max: number) {
  return value.trim().slice(0, max);
}

async function callGroq(system: string, user: string) {
  if (!ENV.groqApiKey) {
    throw new Error("groq_not_configured");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${ENV.groqApiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.7,
        max_tokens: 700,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      // Do not include upstream response bodies: they may contain provider details or secrets.
      throw new Error(`groq_http_${response.status}`);
    }

    return (await response.json()) as GroqResponse;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateToolContent(input: {
  toolId: string;
  prompt: string;
  context?: string;
}) {
  const instruction = TOOL_INSTRUCTIONS[input.toolId];
  if (!instruction) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Ferramenta não reconhecida." });
  }

  const prompt = clean(input.prompt, 4000);
  const context = input.context ? clean(input.context, 1000) : "";
  if (prompt.length < 3) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Descreva um pouco melhor o que você precisa." });
  }

  try {
    const response = await callGroq(
      `Você é a Orivexa AI, uma assistente brasileira prática, criativa e confiável. Estamos em ${CURRENT_YEAR}. Responda em português do Brasil e nunca trate anos anteriores como o ano atual. Leia todos os campos nomeados do pedido e não ignore detalhes, tamanho, idioma, público ou formato. Se um campo estiver vazio, não invente informação: faça uma escolha neutra e explícita. Entregue somente o conteúdo final, sem introduções como "aqui estão", sem despedidas, sem markdown, sem asteriscos e sem rótulos como OPÇÃO 1, OPÇÃO 2 ou "Resultado"; a interface adicionará os botões. Use linguagem natural e variedade real entre alternativas. ${instruction}`,
      `Pedido principal:\n${prompt}${context ? `\n\nContexto adicional:\n${context}` : ""}`,
    );

    const content = response.choices?.[0]?.message?.content;
    const text = typeof content === "string" ? content.trim() : "";
    if (!text) throw new Error("empty_groq_response");
    return { text, model: MODEL, usage: response.usage };
  } catch (error) {
    console.error("[AI] generation_failed", error instanceof Error ? error.name : "unknown");
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "A geração não ficou disponível agora. Tente novamente em instantes.",
    });
  }
}
