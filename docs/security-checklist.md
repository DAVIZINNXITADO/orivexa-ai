# Checklist de segurança e qualidade — Orivexa AI

## Persistência e autenticação

- [x] Resultados salvos em `public.saved_results`, vinculados ao `auth.uid()`.
- [x] RLS aplicado para leitura, inclusão, atualização e exclusão apenas pelo proprietário.
- [x] A chave usada no frontend é a chave pública do Supabase; nenhum segredo de serviço é enviado ao cliente.
- [x] A página `/workspace/salvos` exige autenticação e permite excluir apenas registros do usuário autenticado.
- [x] O fluxo de salvamento trata ausência de sessão e erro de banco sem marcar o resultado como salvo.

## Privacidade e consentimento

- [x] Páginas públicas de privacidade, termos, cookies e segurança.
- [x] Popup de cookies com necessários sempre ativos e escolhas separadas para analytics e publicidade.
- [x] Consentimento armazenado localmente e, quando aplicável, associado à tabela `cookie_consents` pelo usuário.
- [x] Publicidade mantida sem esconder o conteúdo principal da landing page.

## SEO e publicação

- [x] `robots.txt` bloqueia áreas autenticadas e APIs.
- [x] `sitemap.xml` lista as páginas públicas principais.
- [x] Rotas institucionais registradas no manifesto de rotas.
- [x] Domínio público preservado como `https://orivexa-ai.pages.dev`.

## Validações executadas

- `pnpm check` — aprovado.
- `git diff --check` — aprovado.
- `pnpm build:static` — aprovado.

O aviso do Vite sobre `<script src="/api/platform/config.js">` sem `type="module"` já existia no projeto e não impediu o build. O aviso de chunks maiores que 500 kB é uma recomendação de otimização, não uma falha de compilação.
