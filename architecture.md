# Arquitetura e direção visual — Prontiva AI

## Direções avaliadas
- **Laboratório Aurora** — 0,07: SaaS escuro com brilho roxo-azul, cards translúcidos e sensação de criação assistida.
- **Editorial Orbital** — 0,05: composição assimétrica com tipografia editorial e detalhes orbitais para comunicar descoberta.
- **Console Prisma** — 0,03: interface mais técnica, modular e orientada a produtividade, com acentos neon controlados.

Direção escolhida: **Laboratório Aurora**.

## Design Movement
Neo-SaaS de laboratório criativo: uma interface escura, precisa e acolhedora, que combina a confiança de um produto profissional com a energia visual da inteligência artificial.

## Princípios centrais
1. Clareza antes do espetáculo: cada ferramenta explica o próximo passo.
2. Profundidade em camadas: superfícies e gradientes indicam hierarquia sem poluição.
3. Progresso visível: créditos, estados de geração e histórico sempre são compreensíveis.
4. Confiança por transparência: recursos indisponíveis e dependências externas são comunicados claramente.

## Filosofia de cor
O preto azulado cria foco e reduz fadiga visual; o violeta expressa imaginação; o azul elétrico comunica precisão e tecnologia. O gradiente deve aparecer como luz de orientação, não como decoração constante. A cor proprietária da marca é **Aurora Prontiva**, um violeta azulado luminoso usado em CTAs, focos e pequenos sinais de progresso.

## Paradigma de layout
Composição em fluxo: hero com busca central, catálogo organizado por trilhas horizontais e dashboard com navegação lateral persistente. Evitar uma sequência de grades uniformes; combinar faixas de destaque, listas compactas e cards assimétricos para guiar o olhar.

## Elementos de assinatura
- Marca formada por um símbolo de faísca/atalho dentro de um balão arredondado, sugerindo uma ideia que chega pronta.
- Halo Aurora Prontiva em gradientes suaves nos momentos de foco e geração.
- Chips de estado com linguagem humana: “Pronto para criar”, “Aguardando API”, “Última geração”.

## Interação e animação
Interações devem responder rapidamente com microfeedback: hover com elevação mínima, foco com halo, filtros com transição curta e geração com pulso discreto. Usar animações de 150–250 ms, respeitar `prefers-reduced-motion` e nunca animar o conteúdo a ponto de dificultar leitura.

## Tipografia
Usar uma sans-serif contemporânea e legível para interface, com peso 600–700 em títulos e 400–500 no corpo. Títulos devem ter contraste de escala forte; microcopy deve ser curto, direto e humano. Evitar tipografia futurista que prejudique acessibilidade.

## Essência da marca
Prontiva AI reúne ferramentas práticas de IA para criadores, profissionais e pequenos negócios brasileiros que querem transformar uma ideia em algo utilizável rapidamente.

Personalidade: **prática, criativa, confiável**.

## Voz da marca
Headlines são confiantes e orientadas à ação. CTAs usam verbos claros. A comunicação nunca promete resultados mágicos nem finge que uma integração está ativa.

Exemplos:
- “Comece com uma ideia. Saia com algo pronto para usar.”
- “Escolha uma ferramenta e deixe a Prontiva organizar o próximo passo.”

## Wordmark e logo
Wordmark “Prontiva” com o “i” tratado como uma faísca vertical; símbolo separado de balão/faisca para uso em avatar, favicon e navegação compacta. O logo deve funcionar em uma cor e no gradiente Aurora Prontiva.

## Arquitetura técnica
- Frontend React + Vite + TypeScript, rotas estáveis e componentes reutilizáveis.
- Backend Express + tRPC, com procedimentos públicos e protegidos.
- Banco MySQL gerenciado pela plataforma, acessado por Drizzle ORM e migrações versionadas.
- Autenticação baseada no fluxo suportado pelo starter, com roles `user`/`admin` e verificações server-side.
- Camada de domínio para ferramentas e geração: validação, autorização, créditos, adapter de provedor, persistência de histórico e telemetria segura.
- Chaves de provedores em secrets; nenhum segredo no bundle do navegador.
- `public/manus-routes.json` mantido sincronizado com as rotas navegáveis.
- Testes direcionados para limites, permissões, estados de ferramenta e contratos de API.
