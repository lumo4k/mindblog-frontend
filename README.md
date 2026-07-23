# View - SistemaBlog

Frontend web do SistemaBlog, uma interface React para leitura, publicacao e gerenciamento de artigos tecnicos. A aplicacao consome a API do diretorio `back` por HTTP, mantendo sessao por cookie `auth_token` enviado automaticamente com `credentials: 'include'`.

## Stack

- React 19 com TypeScript.
- Vite como servidor de desenvolvimento e build.
- React Router para rotas client-side.
- Context API para estado de autenticacao.
- CSS por arquivo, com variaveis globais em `src/index.css`.
- `react-markdown` para renderizar o conteudo dos artigos.

## Como executar

Instale as dependencias:

```bash
npm install
```

Inicie o frontend em desenvolvimento:

```bash
npm run dev
```

Por padrao, o Vite sobe em `http://localhost:5173`.

O backend deve estar rodando em `http://localhost:3333`, porque `vite.config.ts` faz proxy de `/api` para essa origem durante o desenvolvimento.

## Variaveis de ambiente

A API base vem de `VITE_API_URL`. Se ela nao for definida, o frontend usa `/api`.

Exemplo para desenvolvimento local com proxy do Vite:

```env
VITE_API_URL=/api
```

Exemplo apontando direto para uma API externa:

```env
VITE_API_URL=http://localhost:3333/api
```

## Scripts

- `npm run dev`: inicia o Vite em modo desenvolvimento.
- `npm run build`: executa `tsc -b` e gera o build de producao com Vite.
- `npm run preview`: serve localmente o build gerado.
- `npm run lint`: roda ESLint no projeto.
- `npm run lint:fix`: tenta corrigir problemas de lint automaticamente.
- `npm run format`: formata os arquivos com Prettier.
- `npm run format:check`: valida formatacao sem alterar arquivos.

## Estrutura principal

- `src/main.tsx`: ponto de entrada, registra `BrowserRouter` e `AuthProvider`.
- `src/App.tsx`: define as rotas publicas e autenticadas.
- `src/api.ts`: wrapper de `fetch`, normaliza headers, usa cookies e extrai mensagens de erro da API.
- `src/contexts`: contexto de autenticacao, carregamento da sessao atual, login, cadastro, logout e refresh do usuario.
- `src/services`: camada de acesso a API para auth, artigos, formulario de artigos e dashboard.
- `src/pages`: paginas de home, artigos, detalhe, login, cadastro, dashboard, formulario e configuracoes.
- `src/components`: componentes reutilizaveis de layout e cards de artigos.
- `src/utils/profile-image.ts`: monta URLs de imagem de perfil com versao para evitar cache antigo.

## Rotas da interface

- `/`: home com hero, artigos em destaque, artigos recentes, newsletter visual e CTA de cadastro.
- `/articles`: listagem paginada de artigos, com carregamento incremental por `IntersectionObserver`.
- `/articles/:articleId`: detalhe do artigo, Markdown, metricas, comentarios e curtidas em comentarios.
- `/articles/new`: formulario autenticado para criar artigo.
- `/articles/:articleId/edit`: formulario autenticado para editar artigo proprio.
- `/login`: autenticacao de usuario.
- `/register`: cadastro de usuario.
- `/dashboard`: area autenticada com metricas, artigos do usuario, atividade recente e exclusao de artigos.
- `/settings`: area autenticada para atualizar nome, bio e foto de perfil.

## Integracao com a API

A funcao `apiRequest` em `src/api.ts` concentra as regras de HTTP:

- Prefixa todas as chamadas com `API_URL`.
- Envia `Accept: application/json`.
- Define `Content-Type: application/json` quando o body nao e `FormData`.
- Usa `credentials: 'include'` para enviar e receber cookies HttpOnly.
- Lanca `Error` com a mensagem retornada pela API quando a resposta nao e `2xx`.

As imagens de capa e perfil sao carregadas por URLs da API, por exemplo:

- `/api/articles/:articleId/cover-image`
- `/api/users/:userId/profile-image`

## Fluxos implementados

- Cadastro cria usuario e redireciona para login.
- Login grava a sessao no backend via cookie HttpOnly e atualiza o `AuthProvider`.
- Logout chama a API e limpa o usuario local mesmo se a requisicao falhar.
- Rotas de dashboard, configuracoes e formulario redirecionam para `/login` quando nao ha sessao.
- Criacao e edicao de artigo usam `multipart/form-data`, com capa obrigatoria na criacao e opcional na edicao.
- Detalhe de artigo carrega dados do artigo e comentarios em paralelo.
- Comentarios exigem usuario autenticado para publicar ou curtir.

## Estado atual e cuidados

- O botao de tema no header existe visualmente, mas ainda nao alterna tema.
- Busca e filtro da pagina `/articles` existem na UI, mas ainda nao enviam parametros para a API.
- O botao de curtir artigo aparece no detalhe, mas a interacao implementada hoje esta nas curtidas de comentarios.
- Nao ha testes automatizados configurados neste frontend.
- Como a sessao usa cookie, backend e frontend precisam estar em origens compativeis com a configuracao de CORS e `sameSite`.

## Build de producao

Gere o build:

```bash
npm run build
```

Sirva localmente para validar:

```bash
npm run preview
```

Em producao, configure `VITE_API_URL` para a URL publica da API ou publique o frontend atras de um proxy que encaminhe `/api` para o backend.
