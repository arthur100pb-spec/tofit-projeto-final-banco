# Banco PostgreSQL

A API cria as tabelas e os dados iniciais automaticamente na primeira execução.

## Neon/Vercel

1. Conecte um banco Neon ao projeto Vercel.
2. Confirme que `DATABASE_URL` foi criada no ambiente de produção.
3. Cadastre `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`.
4. Faça um novo deploy.

## DBeaver

No Neon, copie os dados de conexão PostgreSQL. No DBeaver, crie uma conexão
PostgreSQL usando host, porta `5432`, banco, usuário e senha informados pelo
Neon. Use SSL em modo `require`. O DBeaver é o programa para visualizar e
administrar o mesmo banco; ele não hospeda os dados.

Nunca envie o arquivo `.env` ou a senha do banco para o GitHub.
