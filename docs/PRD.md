# PRD do sistema Tô fiT

## 1. Visão do produto

O Tô fiT é uma aplicação web acadêmica de comércio eletrônico voltada à venda de moda fitness. O produto reúne catálogo, autenticação, carrinho, favoritos, checkout demonstrativo e administração de produtos, estoque e pedidos.

## 2. Problema e objetivo

O sistema busca facilitar a apresentação e a venda de produtos da marca em uma experiência responsiva e acessível. O objetivo acadêmico é demonstrar a integração entre frontend, API REST, autenticação, banco de dados relacional e publicação na internet.

## 3. Público-alvo

- Clientes interessados em moda fitness nas linhas Slim e Plus Size.
- Administradores responsáveis por produtos, preços, estoque e acompanhamento de pedidos.
- Professores e avaliadores que precisam verificar os requisitos técnicos do projeto.

## 4. Funcionalidades principais

- Cadastro e login com e-mail ou CPF.
- Catálogo organizado por linha e categoria.
- Página de produto com preço, imagem, tamanho e estoque.
- Carrinho, favoritos e aplicação de cupons.
- Checkout com entrega ou retirada na loja.
- Simulação acadêmica de Pix, cartão e boleto.
- Registro de pedidos e pagamentos no PostgreSQL.
- Painel administrativo protegido para produtos, variações, estoque e pedidos.
- Recursos de acessibilidade, navegação por teclado e leitor de voz.

## 5. Requisitos funcionais

- RF01: permitir o cadastro de clientes com validação dos campos.
- RF02: autenticar usuários e manter a sessão por cookie seguro.
- RF03: listar produtos, categorias, preços e variações disponíveis.
- RF04: permitir adicionar, alterar e remover itens do carrinho.
- RF05: salvar favoritos para usuários autenticados.
- RF06: calcular descontos, frete e total no servidor.
- RF07: registrar pedidos, itens e pagamentos simulados.
- RF08: descontar o estoque na criação do pedido.
- RF09: restringir operações administrativas a contas autorizadas.
- RF10: permitir cadastrar, editar e desativar produtos sem apagar o histórico.

## 6. Requisitos não funcionais

- Interface responsiva e navegável por teclado.
- Senhas armazenadas somente como hash.
- Consultas SQL parametrizadas e validação no servidor.
- Limitação de tentativas excessivas de autenticação.
- Dados persistidos em PostgreSQL hospedado no Neon.
- Aplicação publicada na Vercel e acessível sem depender do computador da equipe.
- Segredos mantidos em variáveis de ambiente, fora do repositório.

## 7. Arquitetura e tecnologias

O frontend utiliza React, TypeScript, Vite e SCSS. O backend utiliza Node.js e Express para disponibilizar uma API REST. A biblioteca `pg` conecta a API ao PostgreSQL hospedado no Neon. A Vercel publica a interface e executa a API como função serverless. As imagens de produtos são distribuídas pelo Cloudinary.

Fluxo principal: navegador → frontend → API REST → PostgreSQL.

## 8. Dados principais

O banco armazena usuários, categorias, produtos, variações de tamanho e estoque, favoritos, carrinhos, pedidos, itens, pagamentos, cupons e tentativas de autenticação. Chaves primárias identificam os registros e chaves estrangeiras mantêm os relacionamentos entre as tabelas.

## 9. Segurança e privacidade

O projeto utiliza hash de senha, cookie de sessão `httpOnly`, validação de entrada, consultas parametrizadas, limitação de requisições e proteção das rotas administrativas. O repositório não deve conter credenciais reais nem dados completos de cartão. As formas de pagamento são exclusivamente demonstrativas.

## 10. Critérios de aceite

- Um cliente consegue se cadastrar, entrar na conta e permanecer autenticado.
- Produtos e estoque são carregados do banco por meio da API.
- Um pedido válido é registrado com seus itens e pagamento simulado.
- O administrador consegue gerenciar produtos e consultar pedidos.
- Os dados permanecem no banco após uma nova publicação da aplicação.
- Os fluxos essenciais podem ser percorridos usando teclado.

## 11. Limitações conhecidas

- Pix, cartão e boleto não processam pagamentos reais.
- A pontuação automática de acessibilidade não garante, isoladamente, conformidade integral com WCAG AAA.
- Serviços gratuitos podem possuir limites de uso, disponibilidade e desempenho.

## 12. Uso de inteligência artificial

A inteligência artificial foi utilizada como ferramenta de apoio, seguindo orientações documentadas em `.agents/skills`. As decisões, revisões, testes e apresentação do projeto permanecem sob responsabilidade da equipe.
