# Regras de Negócio — Back-end (API, Segurança e Banco de Dados)

---

### RN01 — Validação de Esquema no Cadastro
* **Descrição:** Todas as entradas de cadastro devem ser validadas no servidor (via Zod) antes da persistência.
* **Critérios:** Nome (2 a 140 caracteres), e-mail válido, CPF (11 dígitos) e senha (8 a 128 caracteres, armazenada exclusivamente como hash `bcrypt`).

### RN02 — Unicidade de E-mail e CPF
* **Descrição:** O sistema não deve permitir contas duplicadas com as mesmas credenciais principais.
* **Critérios:** Garantir restrições de unicidade (`UNIQUE`) no banco de dados para os campos `email` e `cpf`, retornando erro HTTP `409` em caso de conflito.

### RN03 — Autenticação e Bloqueio por Força Bruta
* **Descrição:** O login deve ser flexível na identificação e protegido contra tentativas excessivas.
* **Critérios:**
  * Aceitar autenticação via e-mail ou CPF acompanhados da senha.
  * Registrar tentativas na tabela `auth_attempts`. Após 8 falhas em um intervalo de 15 minutos, bloquear novas tentativas por 15 minutos (HTTP `429`).

### RN04 — Validade do Token de Recuperação de Senha
* **Descrição:** O fluxo de redefinição de senha deve utilizar tokens temporários e descartáveis.
* **Critérios:** O token gerado possui validade máxima de 30 minutos e é invalidado imediatamente após o primeiro uso.

### RN05 — Proteção de Rotas Autenticadas
* **Descrição:** Endpoints privados devem validar o cookie de sessão (`httpOnly` JWT) no servidor.
* **Critérios:** Bloquear requisições não autenticadas (HTTP `401`) para favoritos, criação de pedidos e consulta de pedidos.

### RN07 e RN08 — Limite de Itens e Baixa de Estoque
* **Descrição:** O servidor deve garantir a integridade do inventário no momento da compra.
* **Critérios:**
  * Validar que cada item tenha entre 1 e 20 unidades.
  * Impedir pedidos com quantidade superior ao estoque atual da variação (`product_variants`).
  * Descontar o estoque atomicamente no ato da criação do pedido.

### RN09 — Recálculo Confiável no Servidor
* **Descrição:** O back-end nunca confia em valores monetários enviados pelo front-end.
* **Critérios:** Ao criar um pedido, o servidor busca os preços vigentes diretamente na tabela `products` (armazenados em centavos) e recalcula subtotal, descontos, frete e total.

### RN10 — Aplicação de Cupons de Desconto
* **Descrição:** Cupons promocionais devem ser validados na tabela `coupons`.
* **Critérios:**
  * Aceitar apenas cupons com status ativo (`PRIMEIRA10` = 10% e `TOFIT15` = 15%).
  * Aplicar o percentual de desconto exclusivamente sobre o subtotal dos produtos.

### RN11 — Cálculo de Frete
* **Descrição:** O custo de envio deve ser calculado conforme a modalidade e o valor da compra.
* **Critérios:**
  * Entrega no endereço: R$ 15,00 (1500 centavos) para subtotais abaixo de R$ 150,00.
  * Frete grátis: aplicado automaticamente quando o subtotal for igual ou superior a R$ 150,00.
  * Retirada na loja: isenta de frete (R$ 0,00).

### RN12 — Validação de Payload de Entrega
* **Descrição:** Pedidos com entrega exigem endereço completo validado pela API.
* **Critérios:** Exigir CEP (8 dígitos), rua, número, bairro, cidade e UF (2 letras).

### RN13 — Desconto para Pagamento via Pix
* **Descrição:** Pagamentos instantâneos possuem incentivo comercial calculado no servidor.
* **Critérios:** Aplicar 5% de desconto sobre o valor resultante após a dedução do cupom e a soma do frete.

### RN14 — Regras de Parcelamento no Cartão
* **Descrição:** O servidor deve simular os encargos de parcelamento conforme a quantidade de parcelas escolhida.
* **Critérios:**
  * De 1 a 3 parcelas: sem juros.
  * De 4 a 12 parcelas: acréscimo simulado de 1,79% por parcela excedente acima da 3ª.
  * Máximo permitido: 12 parcelas.

### RN15 — Processamento de Vencimento do Boleto
* **Descrição:** A data de vencimento do boleto gerado deve obedecer à janela regulamentar do sistema.
* **Critérios:** Aceitar data entre 1 e 30 dias à frente; caso ausente ou fora do intervalo, definir automaticamente para 3 dias corridos.

### RN16 — Persistência Segura de Dados do Cartão
* **Descrição:** Dados completos de cartão não devem ser persistidos no banco de dados.
* **Critérios:** Armazenar na tabela `payments` estritamente os 4 últimos dígitos do cartão.

### RN17 — Ciclo de Vida de Pedidos e Pagamentos
* **Descrição:** A confirmação financeira exige intervenção administrativa.
* **Critérios:**
  * Todo pedido e pagamento nasce com status `pendente`.
  * Apenas usuários com perfil `admin` podem acionar a rota de confirmação, alterando o status do pedido para `pago`.

### RN18 — Cálculo de Prazo Estimado de Entrega
* **Descrição:** O servidor deve calcular e gravar o prazo de entrega com base na UF do endereço.
* **Critérios:**
  * Retirada na loja: até 1 dia útil.
  * Alagoas (AL): 2 a 4 dias úteis.
  * Demais estados do Nordeste: 3 a 6 dias úteis.
  * Sul e Sudeste: 5 a 8 dias úteis.
  * Centro-Oeste: 6 a 9 dias úteis.
  * Norte: 8 a 12 dias úteis.

### RN19 — Exclusão Lógica de Produtos (Soft Delete)
* **Descrição:** A remoção de produtos no painel administrativo não deve apagar registros históricos.
* **Critérios:** Ao excluir um produto, alterar apenas seu status para inativo no banco de dados, preservando a integridade dos pedidos já realizados (`order_items`).
