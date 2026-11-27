-- Estrutura local em português para apresentação no pgAdmin 4.
-- Não altera o banco de produção hospedado no Neon.

BEGIN;

CREATE SCHEMA IF NOT EXISTS apresentacao;
SET search_path TO apresentacao;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGSERIAL PRIMARY KEY,
  nome VARCHAR(140) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  cpf VARCHAR(11) UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil VARCHAR(20) NOT NULL DEFAULT 'cliente' CHECK (perfil IN ('cliente', 'administrador')),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tokens_redefinicao_senha (
  id TEXT PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expira_em TIMESTAMPTZ NOT NULL,
  usado_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tentativas_autenticacao (
  id BIGSERIAL PRIMARY KEY,
  identificador_hash TEXT NOT NULL,
  sucesso BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS tentativas_autenticacao_busca_idx
  ON tentativas_autenticacao(identificador_hash, criado_em DESC);

CREATE TABLE IF NOT EXISTS categorias (
  codigo TEXT PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS produtos (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  categoria_codigo TEXT NOT NULL REFERENCES categorias(codigo),
  linha TEXT NOT NULL CHECK (linha IN ('slim', 'plus')),
  preco_centavos INTEGER NOT NULL CHECK (preco_centavos >= 0),
  preco_antigo_centavos INTEGER,
  imagem_url TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS variacoes_produto (
  id TEXT PRIMARY KEY,
  produto_id TEXT NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  tamanho TEXT NOT NULL,
  cor TEXT NOT NULL,
  estoque INTEGER NOT NULL DEFAULT 0 CHECK (estoque >= 0),
  UNIQUE(produto_id, tamanho, cor)
);

CREATE TABLE IF NOT EXISTS favoritos (
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  produto_id TEXT NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(usuario_id, produto_id)
);

CREATE TABLE IF NOT EXISTS itens_carrinho (
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  produto_id TEXT NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  tamanho TEXT NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade BETWEEN 1 AND 20),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(usuario_id, produto_id, tamanho)
);

CREATE TABLE IF NOT EXISTS cupons (
  codigo TEXT PRIMARY KEY,
  percentual_desconto INTEGER NOT NULL CHECK (percentual_desconto BETWEEN 1 AND 100),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS pedidos (
  id TEXT PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'cancelado')),
  subtotal_centavos INTEGER NOT NULL,
  desconto_centavos INTEGER NOT NULL DEFAULT 0,
  frete_centavos INTEGER NOT NULL DEFAULT 0,
  total_centavos INTEGER NOT NULL,
  cupom_codigo TEXT REFERENCES cupons(codigo),
  ajuste_pagamento_centavos INTEGER NOT NULL DEFAULT 0,
  telefone_cliente TEXT,
  cep TEXT,
  logradouro TEXT,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  cidade TEXT,
  estado TEXT,
  metodo_entrega TEXT NOT NULL DEFAULT 'entrega' CHECK (metodo_entrega IN ('entrega', 'retirada')),
  previsao_entrega TEXT,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS itens_pedido (
  id BIGSERIAL PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  produto_id TEXT NOT NULL REFERENCES produtos(id),
  titulo TEXT NOT NULL,
  tamanho TEXT NOT NULL,
  preco_unitario_centavos INTEGER NOT NULL,
  quantidade INTEGER NOT NULL CHECK (quantidade > 0)
);

CREATE TABLE IF NOT EXISTS pagamentos (
  id TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
  metodo TEXT NOT NULL DEFAULT 'boleto_simulado',
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'cancelado')),
  valor_centavos INTEGER NOT NULL,
  codigo_barras TEXT NOT NULL,
  linha_digitavel TEXT NOT NULL,
  vence_em TIMESTAMPTZ NOT NULL,
  quantidade_parcelas INTEGER NOT NULL DEFAULT 1,
  acrescimo_centavos INTEGER NOT NULL DEFAULT 0,
  codigo_pix TEXT,
  cartao_ultimos4 TEXT,
  pago_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMIT;
