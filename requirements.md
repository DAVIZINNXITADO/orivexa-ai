# Requisitos do Orivexa AI

## Objetivo
Construir uma plataforma SaaS brasileira de ferramentas de inteligência artificial, com experiência simples para iniciantes e arquitetura preparada para produção.

## Marca e experiência
- Nome: Orivexa AI.
- Slogan: "Sua criatividade, potencializada pela inteligência artificial."
- Interface em português brasileiro.
- Tema claro, branco/off-white, moderno e futurista, com bordas azuis, gradientes controlados e sombras discretas.
- Layout responsivo, mobile-first, acessível e com animações suaves.
- Endereço público principal: `https://orivexa-ai.pages.dev`; Vercel permanece apenas como infraestrutura técnica.

## Primeira versão funcional
- Landing page pública em `/` com proposta de valor, benefícios, fluxo de uso, planos, rodapé institucional e CTAs para conta; a busca e o catálogo interativo vivem no workspace autenticado.
- Catálogo com onze ferramentas: legendas para Instagram, ideias para vídeos, nomes para empresas, descrições de produtos, mensagens profissionais, textos, títulos, assistente, ideias de negócios, roteiros e gerador de QR Code.
- Cada ferramenta deve ter formulário, estados de carregamento/erro, área de resultado, copiar e gerar novamente.
- O gerador de QR Code aceita URL ou texto, permite escolher a cor, exibe o código e oferece download PNG; cada geração consome 2 créditos.
- A geração de IA deve usar o backend real, sem respostas fictícias e sem chaves no frontend.
- Conta acessível em `/conta`, com entrada/criação via provedores OAuth habilitados pela plataforma, perfil autenticado e logout. O produto não promete senha própria quando essa modalidade não está configurada.
- Workspace autenticado em `/workspace` com menu lateral, busca, favoritos, categorias, indicador de créditos e catálogo de ferramentas; histórico e configurações podem permanecer sinalizados como próximos recursos.
- O workspace deve evoluir como um cockpit premium: visão geral com atalhos, continuidade de trabalho, itens salvos, favoritos e uma central de integrações separada do catálogo.
- Integrações como Gmail, Google Calendar, Google Drive e webhooks só podem aparecer como conectadas depois de OAuth, escopos mínimos, armazenamento seguro server-side e opção clara de desconectar; estados “em preparação” não podem simular conexão ativa.
- Planos Gratuito, Pro e Premium com limites configuráveis; pagamentos reais permanecem desativados até aprovação e credenciais.
- Área administrativa com proteção real por permissões, usuários, consumo, limites, ferramentas, anúncios e estatísticas.
- Persistência preparada para usuários, perfis, planos, assinaturas, ferramentas, gerações, créditos, consumo de API, configurações e logs administrativos.
- Integração de IA modular, server-side, com chaves apenas em secrets e histórico/consumo persistidos.
- Monetização por publicidade usando somente os três blocos fornecidos pelo proprietário, carregados em componentes isolados, lazy e identificados como "Publicidade"; não inserir scripts de terceiros no `<head>` global.
- Não criar cliques artificiais, pop-ups próprios ou anúncios falsos.
- SEO técnico, metadata, Open Graph, sitemap, robots, URLs amigáveis, desempenho e acessibilidade.
- Rate limiting, validação server-side, proteção de rotas, RLS/controle de acesso e erros seguros.

## Restrições de lançamento
- Não ativar cobranças ou integrações externas sem configuração e aprovação do proprietário.
- Não inventar integrações, clientes, resultados de IA ou estatísticas.
- O domínio público deve continuar no subdomínio `pages.dev`, sem DNS personalizado.
- Scripts de anúncios são terceiros e devem permanecer confinados aos slots de publicidade, com fallback visual e carregamento controlado.

## Entrega esperada
- Código funcional, migrações, autenticação, ferramentas, painel administrativo, testes, documentação de ambiente e instruções de publicação.
- Registrar claramente o que está concluído e o que depende de credenciais externas.

## Dashboard e analytics
- A central privada do proprietário fica disponível em `/dashboard`, com alias `/analytics`, período de 7/30/90 dias, atualização manual e exportação CSV; ela não deve aparecer como recurso comum do workspace.
- A central exibe a saúde observada do site, gerações da IA, tokens somente quando retornados pelo provedor, créditos tarifados, impressões de anúncios, atividade diária, ranking de ferramentas e pontos de atenção da monetização.
- Eventos atuais são coletados de ações reais no navegador e mantidos localmente com retenção limitada; prompts, respostas e dados pessoais não entram no payload de telemetria.
- CTR, CPR, RPM, receita e métricas consolidadas entre dispositivos devem aparecer como indisponíveis até existir integração autorizada com a API do provedor de anúncios e uma fonte persistente server-side.
- O workspace deve oferecer acesso visível ao Analytics, sem alterar a separação entre landing pública e área autenticada.
- Cada ferramenta deve apresentar uma experiência ampla e consistente, com campos essenciais, opções avançadas opcionais e contexto rotulado para reduzir respostas genéricas ou desconectadas.
- Ferramentas de IA devem receber tom, público e formato opcionais quando aplicável; conectores recomendados podem ser descobertos no fluxo, mas não devem ser tratados como conectados sem OAuth e backend seguro.
- O QR Code deve permitir mudar a cor após a geração, baixar o PNG e compartilhar uma mensagem promocional honesta com link para a ferramenta Orivexa.
- A contagem regressiva deve gerar uma página pública compartilhável com evento, data, cor, layout e contagem ao vivo; o cálculo permanece local e determinístico, sem depender da IA.
