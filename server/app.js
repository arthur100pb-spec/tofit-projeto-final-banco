import crypto from 'node:crypto';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { ensureSchema, getPool } from './db.js';
import {
  clearSession,
  createResetToken,
  hashIdentifier,
  hashResetToken,
  issueSession,
  normalizeCpf,
  requireAdmin,
  requireAuth,
  sameOrigin,
} from './security.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(sameOrigin);

let adminPromise;
async function ensureReady() {
  await ensureSchema();
  if (!adminPromise) adminPromise = seedAdmin().catch((error) => {
    adminPromise = undefined;
    throw error;
  });
  await adminPromise;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureReady();
    next();
  } catch (error) {
    next(error);
  }
});

function publicUser(row) {
  return { id: String(row.id), nome: row.name, email: row.email, cpf: row.cpf || undefined, role: row.role };
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  if (password.length < 8) throw new Error('ADMIN_PASSWORD deve ter pelo menos 8 caracteres.');
  const passwordHash = await bcrypt.hash(password, 12);
  await getPool().query(
    `INSERT INTO users(name,email,password_hash,role) VALUES('Administrador Tô fiT',$1,$2,'admin')
     ON CONFLICT DO NOTHING`,
    [email, passwordHash],
  );
  await getPool().query(
    `UPDATE users SET password_hash=$2,role='admin',updated_at=NOW() WHERE LOWER(email)=LOWER($1)`,
    [email, passwordHash],
  );
}

const registerSchema = z.object({
  nome: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(255),
  cpf: z.string().transform(normalizeCpf).refine((cpf) => cpf?.length === 11, 'CPF inválido'),
  senha: z.string().min(8).max(128),
});

const loginSchema = z.object({ identificador: z.string().trim().min(3).max(255), senha: z.string().min(1).max(128) });

app.get('/api/health', async (_req, res) => {
  const result = await getPool().query('SELECT NOW() AS database_time');
  res.json({ status: 'ok', database: 'connected', time: result.rows[0].database_time });
});

app.post('/api/auth/register', async (req, res) => {
  const data = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(data.senha, 12);
  try {
    const result = await getPool().query(
      `INSERT INTO users(name,email,cpf,password_hash) VALUES($1,LOWER($2),$3,$4)
       RETURNING id,name,email,cpf,role`,
      [data.nome, data.email, data.cpf, passwordHash],
    );
    issueSession(res, result.rows[0]);
    res.status(201).json({ user: publicUser(result.rows[0]) });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'E-mail ou CPF já cadastrado.' });
    throw error;
  }
});

app.post('/api/auth/login', async (req, res) => {
  const data = loginSchema.parse(req.body);
  const normalizedCpf = normalizeCpf(data.identificador);
  const identifierHash = hashIdentifier(`${req.ip}:${data.identificador}`);
  const recent = await getPool().query(
    `SELECT COUNT(*)::int AS failures FROM auth_attempts
     WHERE identifier_hash=$1 AND succeeded=FALSE AND created_at > NOW() - INTERVAL '15 minutes'`,
    [identifierHash],
  );
  if (recent.rows[0].failures >= 8) return res.status(429).json({ error: 'Muitas tentativas. Aguarde 15 minutos.' });

  const result = await getPool().query(
    `SELECT id,name,email,cpf,role,password_hash FROM users
     WHERE LOWER(email)=LOWER($1) OR ($2::text IS NOT NULL AND cpf=$2) LIMIT 1`,
    [data.identificador, normalizedCpf?.length === 11 ? normalizedCpf : null],
  );
  const user = result.rows[0];
  const valid = user ? await bcrypt.compare(data.senha, user.password_hash) : false;
  await getPool().query('INSERT INTO auth_attempts(identifier_hash,succeeded) VALUES($1,$2)', [identifierHash, valid]);
  if (!valid) return res.status(401).json({ error: 'E-mail/CPF ou senha inválidos.' });
  issueSession(res, user);
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSession(res);
  res.status(204).end();
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const result = await getPool().query('SELECT id,name,email,cpf,role FROM users WHERE id=$1', [req.auth.userId]);
  if (!result.rows[0]) return res.status(401).json({ error: 'Sessão inválida.' });
  res.json({ user: publicUser(result.rows[0]) });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const email = z.string().email().parse(req.body?.email).toLowerCase();
  const result = await getPool().query('SELECT id FROM users WHERE LOWER(email)=$1', [email]);
  let demoResetToken;
  if (result.rows[0]) {
    const token = createResetToken();
    await getPool().query(
      `INSERT INTO password_reset_tokens(id,user_id,token_hash,expires_at)
       VALUES($1,$2,$3,NOW() + INTERVAL '30 minutes')`,
      [crypto.randomUUID(), result.rows[0].id, hashResetToken(token)],
    );
    if (process.env.ALLOW_DEMO_RESET === 'true') demoResetToken = token;
  }
  res.json({ message: 'Se o e-mail estiver cadastrado, as instruções serão disponibilizadas.', demoResetToken });
});

app.post('/api/auth/reset-password', async (req, res) => {
  const data = z.object({ token: z.string().min(20), senha: z.string().min(8).max(128) }).parse(req.body);
  const tokenHash = hashResetToken(data.token);
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const tokenResult = await client.query(
      `SELECT id,user_id FROM password_reset_tokens
       WHERE token_hash=$1 AND used_at IS NULL AND expires_at > NOW() FOR UPDATE`,
      [tokenHash],
    );
    if (!tokenResult.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Token inválido ou expirado.' });
    }
    const passwordHash = await bcrypt.hash(data.senha, 12);
    await client.query('UPDATE users SET password_hash=$1,updated_at=NOW() WHERE id=$2', [passwordHash, tokenResult.rows[0].user_id]);
    await client.query('UPDATE password_reset_tokens SET used_at=NOW() WHERE id=$1', [tokenResult.rows[0].id]);
    await client.query('COMMIT');
    res.json({ message: 'Senha alterada com sucesso.' });
  } finally {
    client.release();
  }
});

app.get('/api/products', async (_req, res) => {
  const result = await getPool().query(`
    SELECT p.id,p.sku,p.title,p.description,p.category_slug,p.line,p.price_cents,
      p.old_price_cents,p.image_url,p.active,
      COALESCE(JSON_AGG(JSON_BUILD_OBJECT('size',v.size,'color',v.color,'stock',v.stock)
        ORDER BY CASE UPPER(v.size)
          WHEN 'PP' THEN 1 WHEN 'P' THEN 2 WHEN 'M' THEN 3 WHEN 'G' THEN 4
          WHEN 'GG' THEN 5 WHEN 'XGG' THEN 6 WHEN 'ÚNICO' THEN 7 ELSE 8 END, v.size)
        FILTER (WHERE v.id IS NOT NULL),'[]') AS variants
    FROM products p LEFT JOIN product_variants v ON v.product_id=p.id
    WHERE p.active=TRUE GROUP BY p.id ORDER BY p.created_at
  `);
  res.json({ products: result.rows });
});

const adminProductSchema = z.object({
  id: z.string().trim().min(2).max(100),
  sku: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().min(2).max(2000),
  categorySlug: z.string().trim().min(2).max(100),
  categoryName: z.string().trim().min(2).max(120),
  line: z.enum(['slim', 'plus']),
  priceCents: z.number().int().min(0),
  oldPriceCents: z.number().int().min(0).nullable().optional(),
  imageUrl: z.string().url().max(2000),
  active: z.boolean().default(true),
  variants: z.array(z.object({
    size: z.string().trim().min(1).max(30),
    color: z.string().trim().min(1).max(80),
    stock: z.number().int().min(0).max(100000),
  })).min(1).max(100),
});

async function saveAdminProduct(productId, payload, isNew) {
  const data = adminProductSchema.parse({ ...payload, id: productId || payload.id });
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO categories(slug,name) VALUES($1,$2)
       ON CONFLICT(slug) DO UPDATE SET name=EXCLUDED.name`,
      [data.categorySlug, data.categoryName],
    );
    if (isNew) {
      await client.query(
        `INSERT INTO products(id,sku,title,description,category_slug,line,price_cents,old_price_cents,image_url,active)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [data.id, data.sku, data.title, data.description, data.categorySlug, data.line,
          data.priceCents, data.oldPriceCents ?? null, data.imageUrl, data.active],
      );
    } else {
      const updated = await client.query(
        `UPDATE products SET sku=$2,title=$3,description=$4,category_slug=$5,line=$6,
         price_cents=$7,old_price_cents=$8,image_url=$9,active=$10,updated_at=NOW()
         WHERE id=$1 RETURNING id`,
        [data.id, data.sku, data.title, data.description, data.categorySlug, data.line,
          data.priceCents, data.oldPriceCents ?? null, data.imageUrl, data.active],
      );
      if (!updated.rows[0]) throw Object.assign(new Error('Produto não encontrado.'), { status: 404 });
      await client.query('DELETE FROM product_variants WHERE product_id=$1', [data.id]);
    }
    for (const variant of data.variants) {
      await client.query(
        `INSERT INTO product_variants(id,product_id,size,color,stock) VALUES($1,$2,$3,$4,$5)`,
        [`${data.id}:${variant.size}:${variant.color}`, data.id, variant.size, variant.color, variant.stock],
      );
    }
    await client.query('COMMIT');
    return data.id;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

app.get('/api/admin/products', requireAuth, requireAdmin, async (_req, res) => {
  const result = await getPool().query(`
    SELECT p.*,c.name AS category_name,
      COALESCE(JSON_AGG(JSON_BUILD_OBJECT('size',v.size,'color',v.color,'stock',v.stock)
        ORDER BY CASE UPPER(v.size)
          WHEN 'PP' THEN 1 WHEN 'P' THEN 2 WHEN 'M' THEN 3 WHEN 'G' THEN 4
          WHEN 'GG' THEN 5 WHEN 'XGG' THEN 6 WHEN 'ÚNICO' THEN 7 ELSE 8 END, v.size)
        FILTER (WHERE v.id IS NOT NULL),'[]') AS variants
    FROM products p JOIN categories c ON c.slug=p.category_slug
    LEFT JOIN product_variants v ON v.product_id=p.id
    GROUP BY p.id,c.name ORDER BY p.created_at`);
  res.json({ products: result.rows });
});

app.post('/api/admin/products', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = await saveAdminProduct(null, req.body, true);
    res.status(201).json({ id });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'ID, SKU ou variação já cadastrada.' });
    throw error;
  }
});

app.put('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = await saveAdminProduct(req.params.id, req.body, false);
    res.json({ id });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'SKU ou variação já cadastrada.' });
    throw error;
  }
});

app.delete('/api/admin/products/:id', requireAuth, requireAdmin, async (req, res) => {
  const result = await getPool().query(
    'UPDATE products SET active=FALSE,updated_at=NOW() WHERE id=$1 RETURNING id',
    [req.params.id],
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Produto não encontrado.' });
  res.status(204).end();
});

const categorySchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
});

app.get('/api/admin/categories', requireAuth, requireAdmin, async (_req, res) => {
  const result = await getPool().query('SELECT slug,name FROM categories ORDER BY name');
  res.json({ categories: result.rows });
});

app.post('/api/admin/categories', requireAuth, requireAdmin, async (req, res) => {
  const data = categorySchema.parse(req.body);
  await getPool().query('INSERT INTO categories(slug,name) VALUES($1,$2)', [data.slug, data.name]);
  res.status(201).json(data);
});

app.put('/api/admin/categories/:slug', requireAuth, requireAdmin, async (req, res) => {
  const name = z.string().trim().min(2).max(120).parse(req.body?.name);
  const result = await getPool().query('UPDATE categories SET name=$2 WHERE slug=$1 RETURNING slug,name', [req.params.slug, name]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Categoria não encontrada.' });
  res.json(result.rows[0]);
});

app.delete('/api/admin/categories/:slug', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await getPool().query('DELETE FROM categories WHERE slug=$1 RETURNING slug', [req.params.slug]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Categoria não encontrada.' });
    res.status(204).end();
  } catch (error) {
    if (error.code === '23503') return res.status(409).json({ error: 'A categoria possui produtos e não pode ser excluída.' });
    throw error;
  }
});

app.get('/api/favorites', requireAuth, async (req, res) => {
  const result = await getPool().query(
    `SELECT p.id,p.title AS titulo,('R$ ' || REPLACE(TO_CHAR(p.price_cents/100.0,'FM999990D00'),'.',',')) AS preco,
      (p.price_cents/100.0)::float8 AS "precoNum",p.image_url AS imagem,c.name AS categoria
     FROM favorites f JOIN products p ON p.id=f.product_id JOIN categories c ON c.slug=p.category_slug
     WHERE f.user_id=$1 ORDER BY f.created_at`,
    [req.auth.userId],
  );
  res.json({ favorites: result.rows });
});

app.put('/api/favorites', requireAuth, async (req, res) => {
  const ids = z.object({ productIds: z.array(z.string().min(1)).max(100) }).parse(req.body).productIds;
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM favorites WHERE user_id=$1', [req.auth.userId]);
    for (const id of [...new Set(ids)]) {
      await client.query(
        `INSERT INTO favorites(user_id,product_id) SELECT $1,id FROM products WHERE id=$2 ON CONFLICT DO NOTHING`,
        [req.auth.userId, id],
      );
    }
    await client.query('COMMIT');
    res.status(204).end();
  } finally {
    client.release();
  }
});

app.get('/api/cart', requireAuth, async (req, res) => {
  const result = await getPool().query(
    `SELECT p.id,p.title AS titulo,('R$ ' || REPLACE(TO_CHAR(p.price_cents/100.0,'FM999990D00'),'.',',')) AS preco,
      (p.price_cents/100.0)::float8 AS "precoNum",p.image_url AS imagem,c.size AS tamanho,c.quantity AS quantidade
     FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=$1 ORDER BY c.updated_at`,
    [req.auth.userId],
  );
  res.json({ items: result.rows });
});

app.put('/api/cart', requireAuth, async (req, res) => {
  const data = z.object({ items: z.array(z.object({ id: z.string(), tamanho: z.string().min(1), quantidade: z.number().int().min(1).max(20) })).max(100) }).parse(req.body);
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM cart_items WHERE user_id=$1', [req.auth.userId]);
    for (const item of data.items) {
      await client.query(
        `INSERT INTO cart_items(user_id,product_id,size,quantity)
         SELECT $1,p.id,$3,$4 FROM products p JOIN product_variants v ON v.product_id=p.id AND v.size=$3
         WHERE p.id=$2 AND v.stock >= $4 ON CONFLICT(user_id,product_id,size)
         DO UPDATE SET quantity=EXCLUDED.quantity,updated_at=NOW()`,
        [req.auth.userId, item.id, item.tamanho, item.quantidade],
      );
    }
    await client.query('COMMIT');
    res.status(204).end();
  } finally {
    client.release();
  }
});

app.post('/api/orders', requireAuth, async (req, res) => {
  const data = z.object({
    items: z.array(z.object({ id: z.string(), tamanho: z.string(), quantidade: z.number().int().min(1).max(20) })).min(1).max(100),
    coupon: z.string().nullable().optional(),
    customer: z.object({
      name: z.string().trim().min(2).max(140),
      email: z.string().trim().email().max(255),
      phone: z.string().regex(/^\d{10,11}$/),
    }),
    delivery: z.object({
      method: z.enum(['delivery', 'pickup']), cep: z.string().max(8).default(''),
      street: z.string().trim().max(180).default(''), number: z.string().trim().max(30).default(''),
      complement: z.string().trim().max(120).default(''), neighborhood: z.string().trim().max(100).default(''),
      city: z.string().trim().max(100).default(''), state: z.string().trim().max(2).default(''),
      estimate: z.string().trim().max(120),
    }),
    payment: z.object({
      method: z.enum(['pix', 'card', 'boleto']), installments: z.number().int().min(1).max(12).default(1),
      dueDate: z.string().optional(),
      card: z.object({ holder: z.string().trim().min(2).max(140), number: z.string().regex(/^\d{13,19}$/), expiry: z.string().trim().min(4).max(7), cvv: z.string().regex(/^\d{3,4}$/) }).optional(),
    }),
  }).parse(req.body);
  if (data.delivery.method === 'delivery' && (!/^\d{8}$/.test(data.delivery.cep) || !data.delivery.street || !data.delivery.number || !data.delivery.neighborhood || !data.delivery.city || data.delivery.state.length !== 2)) {
    return res.status(400).json({ error: 'Preencha o endereço completo para entrega.' });
  }
  if (data.payment.method === 'card' && !data.payment.card) return res.status(400).json({ error: 'Preencha os dados do cartão simulado.' });
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const orderItems = [];
    for (const item of data.items) {
      const result = await client.query(
        `SELECT p.id,p.title,p.price_cents,v.stock FROM products p
         JOIN product_variants v ON v.product_id=p.id AND v.size=$2
         WHERE p.id=$1 AND p.active=TRUE FOR UPDATE OF v`,
        [item.id, item.tamanho],
      );
      const product = result.rows[0];
      if (!product || product.stock < item.quantidade) throw Object.assign(new Error(`Estoque insuficiente para ${item.id}.`), { status: 409 });
      orderItems.push({ ...item, title: product.title, priceCents: product.price_cents });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.priceCents * item.quantidade, 0);
    let coupon = null;
    let discountPercent = 0;
    if (data.coupon) {
      const couponResult = await client.query('SELECT code,discount_percent FROM coupons WHERE code=UPPER($1) AND active=TRUE', [data.coupon]);
      coupon = couponResult.rows[0]?.code || null;
      discountPercent = couponResult.rows[0]?.discount_percent || 0;
    }
    const discount = Math.round(subtotal * discountPercent / 100);
    const shipping = data.delivery.method === 'pickup' ? 0 : (subtotal >= 15000 ? 0 : 1500);
    const baseTotal = subtotal - discount + shipping;
    const paymentAdjustment = data.payment.method === 'pix'
      ? -Math.round(baseTotal * 0.05)
      : data.payment.method === 'card' && data.payment.installments > 3
        ? Math.round(baseTotal * 0.0179 * (data.payment.installments - 3))
        : 0;
    const total = Math.max(0, baseTotal + paymentAdjustment);
    const orderId = crypto.randomUUID();
    const paymentId = crypto.randomUUID();
    const digits = Array.from({ length: 44 }, () => crypto.randomInt(0, 10)).join('');
    const digitableLine = `${digits.slice(0,5)}.${digits.slice(5,10)} ${digits.slice(10,15)}.${digits.slice(15,21)} ${digits.slice(21,26)}.${digits.slice(26,32)} ${digits.slice(32,33)} ${digits.slice(33)}`;
    const paymentMethod = `${data.payment.method === 'card' ? 'cartao' : data.payment.method}_simulado`;
    const pixCode = data.payment.method === 'pix' ? `PIX-FICTICIO-TOFIT-${orderId}-${total}` : null;
    const cardLast4 = data.payment.method === 'card' ? data.payment.card.number.slice(-4) : null;
    const requestedDueDate = data.payment.method === 'boleto' && data.payment.dueDate ? new Date(`${data.payment.dueDate}T23:59:59-03:00`) : null;
    const maximumDueDate = new Date(Date.now() + 30 * 86400000);
    const dueDate = requestedDueDate && requestedDueDate > new Date() && requestedDueDate <= maximumDueDate
      ? requestedDueDate : new Date(Date.now() + 3 * 86400000);

    await client.query(
      `INSERT INTO orders(id,user_id,subtotal_cents,discount_cents,shipping_cents,total_cents,coupon_code,
       payment_adjustment_cents,customer_phone,postal_code,address_line,address_number,address_complement,
       neighborhood,city,state,delivery_method,delivery_estimate)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
      [orderId, req.auth.userId, subtotal, discount, shipping, total, coupon, paymentAdjustment,
        data.customer.phone, data.delivery.cep || null, data.delivery.street || null, data.delivery.number || null,
        data.delivery.complement || null, data.delivery.neighborhood || null, data.delivery.city || null,
        data.delivery.state || null, data.delivery.method, data.delivery.estimate],
    );
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items(order_id,product_id,title,size,unit_price_cents,quantity) VALUES($1,$2,$3,$4,$5,$6)`,
        [orderId, item.id, item.title, item.tamanho, item.priceCents, item.quantidade],
      );
      await client.query('UPDATE product_variants SET stock=stock-$1 WHERE product_id=$2 AND size=$3', [item.quantidade, item.id, item.tamanho]);
    }
    const payment = await client.query(
      `INSERT INTO payments(id,order_id,method,amount_cents,barcode,digitable_line,due_at,installment_count,fee_cents,pix_code,card_last4)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id,status,method,amount_cents,barcode,digitable_line,due_at,installment_count,fee_cents,pix_code,card_last4`,
      [paymentId, orderId, paymentMethod, total, digits, digitableLine, dueDate,
        data.payment.method === 'card' ? data.payment.installments : 1,
        Math.max(0, paymentAdjustment), pixCode, cardLast4],
    );
    await client.query('DELETE FROM cart_items WHERE user_id=$1', [req.auth.userId]);
    await client.query('COMMIT');
    res.status(201).json({
      order: { id: orderId, status: 'pending', subtotalCents: subtotal, discountCents: discount,
        shippingCents: shipping, paymentAdjustmentCents: paymentAdjustment, totalCents: total,
        deliveryEstimate: data.delivery.estimate },
      payment: payment.rows[0],
      academicNotice: 'PAGAMENTO FICTÍCIO — SEM VALOR FINANCEIRO.',
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

app.get('/api/orders', requireAuth, async (req, res) => {
  const result = await getPool().query(
    `SELECT o.id,o.status,o.total_cents,o.created_at,p.status AS payment_status,p.due_at
     FROM orders o LEFT JOIN payments p ON p.order_id=o.id WHERE o.user_id=$1 ORDER BY o.created_at DESC`,
    [req.auth.userId],
  );
  res.json({ orders: result.rows });
});

app.get('/api/admin/orders', requireAuth, requireAdmin, async (_req, res) => {
  const result = await getPool().query(`
    SELECT o.id,o.status,o.subtotal_cents,o.discount_cents,o.shipping_cents,o.total_cents,
      o.payment_adjustment_cents,o.delivery_method,o.delivery_estimate,o.customer_phone,o.city,o.state,
      o.created_at,u.name AS customer_name,u.email AS customer_email,
      p.id AS payment_id,p.status AS payment_status,p.method,p.due_at,p.paid_at,
      COALESCE(JSON_AGG(JSON_BUILD_OBJECT('title',i.title,'size',i.size,'quantity',i.quantity,
        'unitPriceCents',i.unit_price_cents) ORDER BY i.id) FILTER (WHERE i.id IS NOT NULL),'[]') AS items
    FROM orders o JOIN users u ON u.id=o.user_id
    LEFT JOIN payments p ON p.order_id=o.id LEFT JOIN order_items i ON i.order_id=o.id
    GROUP BY o.id,u.name,u.email,p.id ORDER BY o.created_at DESC`);
  res.json({ orders: result.rows });
});

app.post('/api/admin/payments/:id/confirm', requireAuth, requireAdmin, async (req, res) => {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `UPDATE payments SET status='paid',paid_at=NOW() WHERE id=$1 AND status='pending' RETURNING order_id`,
      [req.params.id],
    );
    if (!result.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Pagamento pendente não encontrado.' });
    }
    await client.query("UPDATE orders SET status='paid',updated_at=NOW() WHERE id=$1", [result.rows[0].order_id]);
    await client.query('COMMIT');
    res.json({ message: 'Pagamento acadêmico confirmado.' });
  } finally {
    client.release();
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint não encontrado.' }));

app.use((error, req, res, _next) => {
  void _next;
  const requestId = crypto.randomUUID();
  console.error(JSON.stringify({ level: 'error', requestId, path: req.path, message: error.message }));
  if (error instanceof z.ZodError) return res.status(400).json({ error: 'Dados inválidos.', details: error.issues.map((issue) => issue.message), requestId });
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Erro interno do servidor.', requestId });
});

export default app;

