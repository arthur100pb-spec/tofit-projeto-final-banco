# Regras de Negócio — Acessibilidade, IHC e Transparência (UX)

---

### RN03 — Feedback Acessível de Bloqueio de Login
* **Descrição:** O usuário deve ser informado de forma clara e imediata quando o acesso for temporariamente bloqueado.
* **Critérios:** Exibir mensagem explícita informando que houve excesso de tentativas e o tempo de espera de 15 minutos, garantindo leitura automática pelo anunciador de acessibilidade e leitores de tela.

### RN06 — Orientação Clara de Seleção de Tamanho
* **Descrição:** A interface deve prevenir erros antes que o usuário tente adicionar um item sem variação escolhida.
* **Critérios:** Sinalizar visualmente e via atributos ARIA qual tamanho está selecionado, ocultar opções sem estoque e fornecer feedback claro (visual e sonoro, quando ativo) caso o usuário tente avançar sem escolher um tamanho.

### RN11 e RN18 — Transparência de Frete e Prazos Regionais
* **Descrição:** Custos de envio e prazos devem ser comunicados sem ambiguidade antes da conclusão da compra.
* **Critérios:**
  * Exibir claramente no resumo do carrinho e do checkout o valor do frete (R$ 15,00), a regra de gratuidade (pedidos a partir de R$ 150,00) e a opção gratuita de retirada na loja.
  * Apresentar a tabela de prazos por região tanto no checkout quanto na página institucional de políticas.

### RN13, RN14 e RN15 — Clareza nas Condições Financeiras
* **Descrição:** Todas as vantagens e encargos das formas de pagamento devem ser transparentes no checkout.
* **Critérios:**
  * Destacar o desconto de 5% no Pix aplicado sobre o valor com frete e cupom.
  * Exibir o detalhamento das parcelas no cartão, diferenciando claramente as opções sem juros (1x a 3x) das opções com acréscimo simulado de 1,79% por parcela adicional (4x a 12x).
  * Informar de maneira legível a data de vencimento definida para o boleto.

### RN20 — Política de Trocas e Devoluções (Direito de Arrependimento)
* **Descrição:** O sistema deve garantir e comunicar o prazo legal de troca ou devolução conforme o Código de Defesa do Consumidor.
* **Critérios:**
  * Assegurar o prazo de até 7 dias corridos após o recebimento do pedido para solicitação de troca ou devolução.
  * Disponibilizar essas diretrizes na página "Trocas", estruturada em seções expansíveis com links de âncora que posicionam o foco do teclado diretamente no título da seção aberta, além de atalho acessível para atendimento via WhatsApp.
