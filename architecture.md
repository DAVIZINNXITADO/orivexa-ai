# Arquitetura e direção visual — Orivexa AI

## Direções avaliadas
- **Editorial Orbital** — 0,07: composição assimétrica, tipografia editorial e detalhes orbitais para comunicar descoberta.
- **Laboratório Aurora** — 0,05: SaaS escuro com brilho roxo-azul, cards translúcidos e sensação de criação assistida.
- **Console Prisma Claro** — 0,03: interface técnica, branca e modular, com bordas azuis, acentos elétricos e sinais de progresso.

Direção escolhida: **Console Prisma Claro**.

## Design Movement
Neo-SaaS claro e tecnológico: uma interface branca, precisa e acolhedora, com uma malha de dados sutil, bordas azuis e acentos elétricos que transformam inteligência artificial em um fluxo de trabalho confiável.

## Princípios centrais
1. Clareza antes do espetáculo: cada ferramenta explica o próximo passo.
2. Contraste por estrutura: bordas azuis, espaçamento e tipografia criam hierarquia antes de gradientes.
3. Progresso visível: estados de geração e disponibilidade são compreensíveis.
4. Confiança por transparência: autenticação, anúncios e dependências externas são comunicados claramente.

## Filosofia de cor
O branco e o azul muito claro criam uma superfície aberta e profissional, adequada ao público brasileiro e confortável em sessões longas. O azul elétrico comunica precisão, ação e tecnologia; lilás, ciano, rosa e âmbar aparecem apenas como códigos de categoria. A cor proprietária da marca é **Azul Orivexa**, um azul elétrico profundo usado em CTAs, focos, ícones e sinais de avanço.

## Paradigma de layout
Composição em fluxo assimétrico: o hero combina headline, busca e um sinal editorial lateral; o catálogo usa cards com informação compacta; seções de processo usam linhas horizontais e numeração; a conta separa promessa e ação. Evitar uma sequência de grades uniformes, usando faixas de anúncio e painéis de destaque como pausas visuais.

## Elementos de assinatura
- Marca formada por um símbolo de faísca/atalho dentro de um módulo arredondado com borda azul.
- Malha técnica azul muito suave no hero, como uma folha de coordenadas.
- Chips de estado com linguagem humana: “IA disponível”, “Pronto para criar”, “Conta ativa”.

## Interação e animação
Interações respondem em 150–250 ms: cards elevam poucos pixels, bordas ficam mais azuis, filtros mudam de superfície e a geração mostra um estado de carregamento. Anúncios carregam lazy e dentro de slots nomeados. Respeitar `prefers-reduced-motion` e nunca animar o conteúdo a ponto de dificultar leitura.

## Tipografia
Usar sans-serif contemporânea e legível para interface, com peso 700 em títulos e 400–600 no corpo. Títulos têm escala forte e tracking apertado; microcopy é curto, direto e humano. Evitar tipografia futurista que prejudique acessibilidade.

## Essência da marca
Orivexa AI reúne ferramentas práticas de IA para criadores, profissionais e pequenos negócios brasileiros que querem transformar uma ideia em algo utilizável rapidamente.

Personalidade: **prática, criativa, confiável**.

## Voz da marca
Headlines são confiantes e orientadas à ação. CTAs usam verbos claros. A comunicação nunca promete resultados mágicos nem finge que uma integração está ativa.

Exemplos:
- “Comece com uma ideia. Saia com algo pronto para usar.”
- “Escolha uma ferramenta e deixe a Orivexa organizar o próximo passo.”

## Wordmark e logo
Wordmark “Orivexa” com o “i” tratado como uma faísca vertical; símbolo separado de balão/faisca para uso em avatar, favicon e navegação compacta. O logo funciona em uma cor, em azul Orivexa e sobre a superfície branca.

## Arquitetura técnica
- Frontend React + Vite + TypeScript, rotas estáveis e componentes reutilizáveis.
- Backend Express + tRPC, com procedimentos públicos e protegidos.
- Banco MySQL gerenciado pela plataforma, acessado por Drizzle ORM e migrações versionadas.
- Autenticação baseada no OAuth suportado pelo starter, com roles `user`/`admin` e verificações server-side.
- Camada de domínio para ferramentas e geração: validação, autorização, créditos, adapter de provedor, persistência de histórico e telemetria segura.
- Chaves de provedores em secrets; nenhum segredo no bundle do navegador.
- `public/manus-routes.json` mantido sincronizado com `/`, `/login`, `/workspace` e o alias legado `/conta`.
- `AdSlot` concentra os scripts de publicidade de terceiros e só os carrega quando o slot se aproxima da viewport.
- Testes direcionados para limites, permissões, estados de ferramenta e contratos de API.

## Evolução de produto — landing e workspace

- `/` é uma landing page pública, com narrativa curta, prévia visual do produto, recursos, processo, planos e chamadas para ação.
- `/workspace` é a área autenticada de trabalho: navegação lateral persistente, busca duplicada no topo e no catálogo, filtros por categoria, favoritos, créditos e geração real de IA.
- O workspace adota um cockpit de criação com visão geral, atalhos para nova criação, salvos e integrações; o catálogo continua sendo uma camada do produto, não a única experiência.
- `/workspace/integracoes` é uma área autenticada e noindex para conexões externas. Gmail, Google Calendar, Google Drive e webhooks permanecem com estado explícito de preparação até a implementação do OAuth e do armazenamento seguro de tokens no backend.
- O login continua em `/login`; após autenticar, a conta aponta para o workspace. `/conta` permanece somente como alias de compatibilidade.
- O `GenerationPanel` usa campos essenciais rotulados, um conjunto reutilizável de opções avançadas opcionais (tom, público e formato) e uma nota de capacidades de conectores; nenhum conector é considerado ativo enquanto OAuth e armazenamento server-side não existirem.
- `/cronometro` é uma página pública compartilhável orientada por query params de apresentação (`data`, `titulo`, `cor` e `layout`). O relógio é calculado no cliente, sem IA, e pode ser aberto ou compartilhado a partir da ferramenta autenticada.
- O resultado do QR Code permanece local e controlável: permite recalcular o PNG com outra cor e usa Web Share/cópia como fallback para uma mensagem promocional que aponta para a ferramenta Orivexa.

## Analytics e telemetria
- `client/src/lib/analytics.ts` define o contrato de eventos (`page_view`, `tool_open`, `generation_success`, `generation_error`, `credit_spend` e `ad_impression`), retenção local limitada e exportação CSV.
- `App.tsx`, `Workspace.tsx` e `AdSlot.tsx` registram ações reais sem armazenar prompts, conteúdo gerado ou cliques cross-origin de anúncios.
- `/dashboard` e `/analytics` são rotas reservadas à central operacional do proprietário, visualmente separadas do workspace e sem link no menu comum; enquanto não houver telemetria persistente, sinalizam claramente a origem local e os estados sem dados.
- Os handlers de IA propagam `usage.total_tokens` quando o provedor retorna esse campo; ausência do campo permanece como dado ausente, nunca estimado.
- A evolução server-side deve migrar o mesmo contrato para uma tabela de telemetria com retenção, controle de acesso e agregações por usuário/projeto. CTR, CPR e receita exigem API autorizada do provedor de anúncios e não são inferidos no cliente.
