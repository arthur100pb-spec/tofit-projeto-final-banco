import pg from 'pg';

const { Pool } = pg;

let pool;
let schemaPromise;

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL não foi configurada.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return pool;
}

export async function ensureSchema() {
  if (!schemaPromise) schemaPromise = createSchema().catch((error) => {
    schemaPromise = undefined;
    throw error;
  });
  return schemaPromise;
}

async function createSchema() {
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(140) NOT NULL,
      email VARCHAR(255) NOT NULL,
      cpf VARCHAR(11),
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique ON users (LOWER(email));
    CREATE UNIQUE INDEX IF NOT EXISTS users_cpf_unique ON users (cpf) WHERE cpf IS NOT NULL;

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categories (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category_slug TEXT NOT NULL REFERENCES categories(slug),
      line TEXT NOT NULL CHECK (line IN ('slim', 'plus')),
      price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
      old_price_cents INTEGER,
      image_url TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      UNIQUE(product_id, size, color)
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0 AND quantity <= 20),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(user_id, product_id, size)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
      active BOOLEAN NOT NULL DEFAULT TRUE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
      subtotal_cents INTEGER NOT NULL,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      shipping_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      coupon_code TEXT REFERENCES coupons(code),
      payment_adjustment_cents INTEGER NOT NULL DEFAULT 0,
      customer_phone TEXT,
      postal_code TEXT,
      address_line TEXT,
      address_number TEXT,
      address_complement TEXT,
      neighborhood TEXT,
      city TEXT,
      state TEXT,
      delivery_method TEXT NOT NULL DEFAULT 'delivery',
      delivery_estimate TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id BIGSERIAL PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES products(id),
      title TEXT NOT NULL,
      size TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
      method TEXT NOT NULL DEFAULT 'boleto_simulado',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
      amount_cents INTEGER NOT NULL,
      barcode TEXT NOT NULL,
      digitable_line TEXT NOT NULL,
      due_at TIMESTAMPTZ NOT NULL,
      installment_count INTEGER NOT NULL DEFAULT 1,
      fee_cents INTEGER NOT NULL DEFAULT 0,
      pix_code TEXT,
      card_last4 TEXT,
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS auth_attempts (
      id BIGSERIAL PRIMARY KEY,
      identifier_hash TEXT NOT NULL,
      succeeded BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS auth_attempts_lookup_idx
      ON auth_attempts(identifier_hash, created_at DESC);

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_adjustment_cents INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS postal_code TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS address_line TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS address_number TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS address_complement TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS neighborhood TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS city TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS state TEXT;
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_method TEXT NOT NULL DEFAULT 'delivery';
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_estimate TEXT;
    ALTER TABLE payments ADD COLUMN IF NOT EXISTS installment_count INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE payments ADD COLUMN IF NOT EXISTS fee_cents INTEGER NOT NULL DEFAULT 0;
    ALTER TABLE payments ADD COLUMN IF NOT EXISTS pix_code TEXT;
    ALTER TABLE payments ADD COLUMN IF NOT EXISTS card_last4 TEXT;
  `);

  await seedCatalog(db);
}

async function seedCatalog(db) {
  const categories = [
    ['top', 'Top'],
    ['macaquinho', 'Macaquinho'],
    ['conjunto-de-short', 'Conjunto de short'],
  ];
  for (const [slug, name] of categories) {
    await db.query(
      `INSERT INTO categories(slug, name) VALUES($1, $2)
       ON CONFLICT(slug) DO UPDATE SET name = EXCLUDED.name`,
      [slug, name],
    );
  }

  const products = [
    ['top-tube', 'TB5726', 'Top Tube - Coleção MOOD', 'Top Tube Fitness com decote reto - Tô fiT Azul Petróleo', 'top', 'slim', 6590, 7990, 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108744/fw2qrcrotjcijkonemun.png', ['P', 'M', 'G', 'GG'], 'Azul Petróleo'],
    ['macaquinho-eve', 'MC8910', 'Macaquinho EVE', 'Macaquinho fitness curto feminino modelo EVE na cor preta com alças anatômicas', 'macaquinho', 'slim', 16990, 19990, 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108940/j1rdcmjyxkvfwhxepjv8.png', ['P', 'M', 'G', 'GG'], 'Preto'],
    ['conjuntinho-plus', 'CJ4432', 'Conjunto de Short Plus Size', 'Conjunto fitness feminino Plus Size com top e short de cós anatômico', 'conjunto-de-short', 'plus', 17590, 21000, 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108686/qkeybygqpkltzd921brg.png', ['Único'], 'Preto'],
  ];

  for (const product of products) {
    const [id, sku, title, description, category, line, price, oldPrice, image, sizes, color] = product;
    await db.query(
      `INSERT INTO products(id, sku, title, description, category_slug, line, price_cents, old_price_cents, image_url)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT(id) DO UPDATE SET sku=EXCLUDED.sku, title=EXCLUDED.title,
       description=EXCLUDED.description, category_slug=EXCLUDED.category_slug,
       line=EXCLUDED.line, price_cents=EXCLUDED.price_cents,
       old_price_cents=EXCLUDED.old_price_cents, image_url=EXCLUDED.image_url,
       updated_at=NOW()`,
      [id, sku, title, description, category, line, price, oldPrice, image],
    );
    for (const size of sizes) {
      await db.query(
        `INSERT INTO product_variants(id, product_id, size, color, stock)
         VALUES($1,$2,$3,$4,20) ON CONFLICT(id) DO NOTHING`,
        [`${id}:${size}`, id, size, color],
      );
    }
  }

  await db.query(`
    DELETE FROM categories
    WHERE slug='conjunto-de-blusa'
      AND NOT EXISTS (SELECT 1 FROM products WHERE category_slug='conjunto-de-blusa')
  `);

  await db.query(`
    INSERT INTO coupons(code, discount_percent) VALUES ('PRIMEIRA10', 10), ('TOFIT15', 15)
    ON CONFLICT(code) DO UPDATE SET discount_percent=EXCLUDED.discount_percent, active=TRUE
  `);
}

