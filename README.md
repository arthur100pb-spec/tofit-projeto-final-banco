# Tô fiT — Projeto final com banco PostgreSQL

Projeto acadêmico de loja virtual desenvolvido em React, TypeScript e Sass. A
API Node.js persiste contas, carrinhos, favoritos, estoque, pedidos e pagamentos
acadêmicos em PostgreSQL.

## Executar localmente

1. Copie `.env.example` para `.env` e preencha as variáveis.
2. Execute `npm install`.
3. Em um terminal, execute `npm run dev:api`.
4. Em outro terminal, execute `npm run dev`.

O frontend abre em `http://localhost:5173` e encaminha `/api` para a API local.

## Publicar na Vercel

Conecte o repositório à Vercel, vincule um banco Neon e configure:

- `DATABASE_URL`
- `JWT_SECRET` com pelo menos 32 caracteres
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` com pelo menos 8 caracteres

Depois faça um novo deploy. A primeira chamada da API cria o esquema e os dados
iniciais. A rota `/api/health` verifica a conexão.

## Aviso acadêmico

O boleto gerado é totalmente fictício, não utiliza instituição financeira e não
possui valor monetário real.
