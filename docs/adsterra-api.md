# Integração Adsterra Publisher API

Fonte oficial: https://docs.adsterratools.com/public/v3/publishers-api
Guia oficial: https://adsterra.com/blog/how-to-use-adsterra-publishers-api/

A API de Publisher usa a base `https://api3.adsterratools.com/publisher`, autenticação pelo header `X-API-Key`, somente operações GET e limite documentado de 1200 requisições por minuto por usuário. O relatório de estatísticas usa `GET /stats.json` e aceita `start_date`, `finish_date`, `domain`, `placement`, `group_by` e `country`. O retorno pode conter impressões, cliques, CTR, CPM e receita. A chave deve ficar apenas como segredo no backend/Cloudflare; nunca no bundle do navegador ou no Git.
