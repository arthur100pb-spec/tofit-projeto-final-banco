# Regras de Negócio — Front-end (Interface e Fluxos)

### RN01 — Validação de Cadastro
* **Descrição:** Os campos do formulário de cadastro devem ser validados visualmente antes do envio.
* **Critérios:**
  * Nome: obrigatório, entre 2 e 140 caracteres.
  * E-mail: obrigatório, formato válido.
  * CPF: obrigatório, exatamente 11 dígitos numéricos.
  * Senha: obrigatória, entre 8 e 128 caracteres.

### RN05 — Restrição de Acesso na Interface
* **Descrição:** Funcionalidades exclusivas devem ser bloqueadas visualmente para visitantes não autenticados.
* **Critérios:**
  * Apenas usuários logados podem favoritar produtos, finalizar compras no checkout e consultar histórico de pedidos.
  * Visitantes que tentarem acessar essas ações devem ser redirecionados ou convidados a realizar login.

### RN06 — Seleção Obrigatória de Variação
* **Descrição:** O usuário deve selecionar uma variação válida do produto antes de adicioná-lo à sacola.
* **Critérios:**
  * Exigir a escolha do tamanho antes de concluir a ação de adicionar ao carrinho.
  * Exibir apenas variações disponíveis em estoque e sinalizar produtos esgotados como indisponíveis.

### RN07 — Limite de Quantidade por Item
* **Descrição:** O controle de quantidade no carrinho deve respeitar os limites mínimo e máximo permitidos.
* **Critérios:**
  * Cada item do carrinho aceita no mínimo 1 e no máximo 20 unidades.
  * Os botões de incremento e decremento devem respeitar esse intervalo e o limite de estoque disponível.

### RN12 — Validação de Endereço de Entrega
* **Descrição:** Quando a modalidade "Entrega no endereço" for selecionada no checkout, todos os campos obrigatórios devem ser validados.
* **Critérios:**
  * CEP: 8 dígitos numéricos.
  * Rua, número, bairro e cidade: preenchimento obrigatório.
  * UF: exatamente 2 letras.
  * Complemento: campo opcional.

### RN15 — Seleção de Vencimento do Boleto
* **Descrição:** O checkout deve permitir a escolha da data de vencimento ao selecionar pagamento via boleto.
* **Critérios:**
  * Permitir datas entre 1 e 30 dias à frente da data atual.
  * Caso nenhuma data válida seja selecionada, o sistema assumirá o vencimento padrão de 3 dias.

### RN16 — Mascaramento e Segurança de Cartão na Tela
* **Descrição:** O front-end não deve armazenar ou exibir dados sensíveis completos do cartão de crédito.
* **Critérios:**
  * Apresentar aviso explícito de que o pagamento é simulado (ambiente acadêmico) e orientar a não inserir dados reais.
  * No resumo e comprovante do pedido, exibir exclusivamente os 4 últimos dígitos do cartão informado.
