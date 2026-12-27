# Requisitos do Prontiva AI

## Objetivo
Construir uma plataforma SaaS brasileira de ferramentas de inteligência artificial, com experiência simples para iniciantes e arquitetura preparada para produção.

## Marca e experiência
- Nome: Prontiva AI.
- Slogan: "Sua criatividade, potencializada pela inteligência artificial."
- Interface em português brasileiro.
- Tema escuro como padrão, com estética SaaS premium em roxo, azul e preto.
- Layout responsivo, mobile-first, acessível e com animações suaves.

## Primeira versão funcional
- Landing page com proposta de valor, busca, categorias, ferramentas populares, benefícios, planos, depoimentos demonstrativos identificados como exemplos e rodapé institucional.
- Catálogo inicial com dez ferramentas: legendas para Instagram, ideias para vídeos, nomes para empresas, descrições de produtos, mensagens profissionais, textos, títulos, assistente, ideias de negócios e roteiros.
- Cada ferramenta deve ter formulário, estados de carregamento/erro, área de resultado, copiar e gerar novamente.
- Sem resultados fictícios apresentados como respostas reais: sem credencial de IA, informar que a ferramenta aguarda configuração.
- Dashboard com menu lateral, busca, favoritos, histórico e indicador de créditos.
- Autenticação segura, perfil, logout e recuperação conforme os provedores suportados pela plataforma.
- Planos Gratuito, Pro e Premium com limites configuráveis; pagamentos reais permanecem desativados até aprovação e credenciais.
- Área administrativa com proteção real por permissões, usuários, consumo, limites, ferramentas, anúncios e estatísticas.
- Persistência preparada para usuários, perfis, planos, assinaturas, ferramentas, gerações, créditos, consumo de API, configurações e logs administrativos.
- Integração de IA modular, server-side, com chaves apenas em secrets e histórico/consumo persistidos.
- Preparação para anúncios, afiliados e créditos, sem anúncios falsos ou cliques artificiais.
- SEO técnico, metadata, Open Graph, sitemap, robots, URLs amigáveis, desempenho e acessibilidade.
- Rate limiting, validação server-side, proteção de rotas, RLS/controle de acesso e erros seguros.

## Restrições de lançamento
- Não ativar cobranças ou integrações externas sem configuração e aprovação do proprietário.
- Não inventar integrações, clientes, resultados de IA ou estatísticas.
- O domínio e DNS devem ser conectados usando Vercel/Cloudflare somente após validação da configuração; alterações destrutivas ou publicação final exigem confirmação específica.

## Entrega esperada
- Código funcional, migrações, autenticação, ferramentas, painel administrativo, testes, documentação de ambiente e instruções de publicação.
- Registrar claramente o que está concluído e o que depende de credenciais externas.
