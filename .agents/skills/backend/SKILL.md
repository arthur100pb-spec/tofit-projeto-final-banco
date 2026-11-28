---
name: backend-tofit
description: Orientações para backend, API e banco de dados do projeto Tô fiT.
---

# Backend Tô fiT

## Objetivo

Auxiliar na manutenção da API REST e da integração segura com o PostgreSQL.

## Tecnologias

- Node.js
- Express
- PostgreSQL
- Neon
- Biblioteca pg
- Funções serverless da Vercel

## Orientações

- Manter a API REST como ligação entre frontend e banco de dados.
- Validar no servidor todos os dados recebidos.
- Utilizar consultas parametrizadas para reduzir o risco de SQL Injection.
- Armazenar senhas somente como hash e proteger rotas administrativas.
- Manter chaves primárias, chaves estrangeiras e restrições de integridade.
- Calcular preços, descontos, frete e estoque no servidor.
- Não colocar senhas, tokens ou endereços privados de conexão no GitHub.

## Validação

- Testar cadastro, login, produtos, estoque, pedidos e pagamentos simulados.
- Verificar os códigos HTTP e as mensagens retornadas pela API.
- Confirmar a persistência das informações no PostgreSQL.

