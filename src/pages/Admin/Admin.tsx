import { FormEvent, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { apiRequest } from '../../services/api';
import styles from './admin.module.scss';

type Variant = { size: string; color: string; stock: number };
type AdminProduct = {
  id: string; sku: string; title: string; description: string; category_slug: string;
  category_name: string; line: 'slim' | 'plus'; price_cents: number;
  old_price_cents: number | null; image_url: string; active: boolean; variants: Variant[];
};
type Category = { slug: string; name: string };
type Order = {
  id: string; status: string; total_cents: number; created_at: string;
  customer_name: string; customer_email: string; payment_id: string | null;
  customer_phone: string | null; delivery_method: string; delivery_estimate: string | null;
  city: string | null; state: string | null; method: string | null;
  payment_status: string | null; items: Array<{ title: string; size: string; quantity: number }>;
};

const emptyForm = {
  id: '', sku: '', title: '', description: '', categorySlug: '', categoryName: '',
  line: 'slim' as 'slim' | 'plus', price: '', oldPrice: '', imageUrl: '', active: true,
  variants: 'P|Preto|10\nM|Preto|10\nG|Preto|10\nGG|Preto|10',
};

const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const sizeOrder = ['PP', 'P', 'M', 'G', 'GG', 'XGG', 'ÚNICO'];
const sortVariants = (a: Variant, b: Variant) => {
  const aIndex = sizeOrder.indexOf(a.size.toUpperCase());
  const bIndex = sizeOrder.indexOf(b.size.toUpperCase());
  return (aIndex < 0 ? sizeOrder.length : aIndex) - (bIndex < 0 ? sizeOrder.length : bIndex)
    || a.size.localeCompare(b.size, 'pt-BR');
};

export default function Admin() {
  const { user, isLoading } = useAuth();
  const { refresh: refreshCatalog } = useCatalog();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState({ slug: '', name: '' });
  const [categoryNames, setCategoryNames] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [productData, categoryData, orderData] = await Promise.all([
      apiRequest<{ products: AdminProduct[] }>('/api/admin/products'),
      apiRequest<{ categories: Category[] }>('/api/admin/categories'),
      apiRequest<{ orders: Order[] }>('/api/admin/orders'),
    ]);
    setProducts(productData.products);
    setCategories(categoryData.categories);
    setCategoryNames(Object.fromEntries(categoryData.categories.map((category) => [category.slug, category.name])));
    setOrders(orderData.orders);
  };

  useEffect(() => {
    if (user?.role === 'admin') void loadData().catch((error) => setMessage(error.message));
  }, [user]);

  if (isLoading) return <main id="main-content" className={styles.page}><p>Carregando...</p></main>;
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;

  const editProduct = (product: AdminProduct) => {
    setEditingId(product.id);
    setForm({
      id: product.id, sku: product.sku, title: product.title, description: product.description,
      categorySlug: product.category_slug, categoryName: product.category_name, line: product.line,
      price: (product.price_cents / 100).toFixed(2),
      oldPrice: product.old_price_cents ? (product.old_price_cents / 100).toFixed(2) : '',
      imageUrl: product.image_url, active: product.active,
      variants: [...product.variants].sort(sortVariants).map((v) => `${v.size}|${v.color}|${v.stock}`).join('\n'),
    });
    document.getElementById('admin-product-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const submitProduct = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('Salvando produto...');
    try {
      const variants = form.variants.split('\n').filter(Boolean).map((line) => {
        const [size, color, stock] = line.split('|').map((value) => value.trim());
        return { size, color, stock: Number(stock) };
      }).sort(sortVariants);
      const body = {
        id: form.id.trim(), sku: form.sku.trim(), title: form.title.trim(),
        description: form.description.trim(), categorySlug: form.categorySlug.trim().toLowerCase(),
        categoryName: form.categoryName.trim(), line: form.line,
        priceCents: Math.round(Number(form.price.replace(',', '.')) * 100),
        oldPriceCents: form.oldPrice ? Math.round(Number(form.oldPrice.replace(',', '.')) * 100) : null,
        imageUrl: form.imageUrl.trim(), active: form.active, variants,
      };
      await apiRequest(editingId ? `/api/admin/products/${editingId}` : '/api/admin/products', {
        method: editingId ? 'PUT' : 'POST', body: JSON.stringify(body),
      });
      setForm(emptyForm);
      setEditingId(null);
      await Promise.all([loadData(), refreshCatalog()]);
      setMessage('Produto salvo e catálogo atualizado.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao salvar produto.');
    }
  };

  const deactivateProduct = async (product: AdminProduct) => {
    if (!window.confirm(`Desativar ${product.title}?`)) return;
    await apiRequest(`/api/admin/products/${product.id}`, { method: 'DELETE' });
    await Promise.all([loadData(), refreshCatalog()]);
    setMessage('Produto desativado.');
  };

  const addCategory = async (event: FormEvent) => {
    event.preventDefault();
    await apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(newCategory) });
    setNewCategory({ slug: '', name: '' });
    await loadData();
  };

  const renameCategory = async (category: Category) => {
    await apiRequest(`/api/admin/categories/${category.slug}`, {
      method: 'PUT', body: JSON.stringify({ name: categoryNames[category.slug] }),
    });
    await loadData();
    setMessage('Categoria atualizada.');
  };

  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Excluir a categoria ${category.name}?`)) return;
    try {
      await apiRequest(`/api/admin/categories/${category.slug}`, { method: 'DELETE' });
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível excluir.');
    }
  };

  const confirmPayment = async (order: Order) => {
    if (!order.payment_id) return;
    await apiRequest(`/api/admin/payments/${order.payment_id}/confirm`, { method: 'POST' });
    await loadData();
    setMessage('Pagamento acadêmico confirmado.');
  };

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.heading}>
        <div><p>Área protegida</p><h1>Painel administrativo</h1></div>
        <span>{user.email}</span>
      </header>
      {message && <p className={styles.message} role="status">{message}</p>}

      <section className={styles.section} aria-labelledby="products-title">
        <h2 id="products-title">Produtos e estoque</h2>
        <form id="admin-product-form" className={styles.form} onSubmit={submitProduct}>
          <label>ID/slug<input required disabled={!!editingId} value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} /></label>
          <label>SKU<input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></label>
          <label className={styles.wide}>Nome<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className={styles.wide}>Descrição<textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label>Categoria (slug)<input required value={form.categorySlug} onChange={(e) => setForm({ ...form, categorySlug: e.target.value })} /></label>
          <label>Nome da categoria<input required value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} /></label>
          <label>Linha<select value={form.line} onChange={(e) => setForm({ ...form, line: e.target.value as 'slim' | 'plus' })}><option value="slim">Slim</option><option value="plus">Plus Size</option></select></label>
          <label>Preço (R$)<input required inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
          <label>Preço anterior (R$)<input inputMode="decimal" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} /></label>
          <label className={styles.wide}>URL da imagem<input required type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></label>
          <label className={styles.wide}>Variações — uma por linha: tamanho|cor|estoque<textarea required value={form.variants} onChange={(e) => setForm({ ...form, variants: e.target.value })} /></label>
          <label className={styles.check}><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Produto ativo</label>
          <div className={styles.actions}><button type="submit">{editingId ? 'Salvar alterações' : 'Cadastrar produto'}</button>{editingId && <button type="button" className={styles.secondary} onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancelar</button>}</div>
        </form>

        <div className={styles.tableWrap}><table><thead><tr><th>Produto</th><th>Preço</th><th>Estoque</th><th>Status</th><th>Ações</th></tr></thead><tbody>
          {products.map((product) => <tr key={product.id}><td><strong>{product.title}</strong><small>{product.sku}</small></td><td>{money(product.price_cents)}</td><td>{product.variants.reduce((sum, variant) => sum + variant.stock, 0)}</td><td>{product.active ? 'Ativo' : 'Inativo'}</td><td><button onClick={() => editProduct(product)}>Editar</button>{product.active && <button className={styles.danger} onClick={() => void deactivateProduct(product)}>Desativar</button>}</td></tr>)}
        </tbody></table></div>
      </section>

      <section className={styles.section} aria-labelledby="categories-title">
        <h2 id="categories-title">Categorias</h2>
        <form className={styles.inlineForm} onSubmit={addCategory}><label>Slug<input required pattern="[a-z0-9-]+" value={newCategory.slug} onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })} /></label><label>Nome<input required value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} /></label><button type="submit">Adicionar</button></form>
        <ul className={styles.categoryList}>{categories.map((category) => <li key={category.slug}><code>{category.slug}</code><input aria-label={`Nome de ${category.slug}`} value={categoryNames[category.slug] || ''} onChange={(e) => setCategoryNames({ ...categoryNames, [category.slug]: e.target.value })} /><button onClick={() => void renameCategory(category)}>Salvar</button><button className={styles.danger} onClick={() => void deleteCategory(category)}>Excluir</button></li>)}</ul>
      </section>

      <section className={styles.section} aria-labelledby="orders-title">
        <h2 id="orders-title">Pedidos e pagamentos</h2>
        {orders.length === 0 ? <p>Nenhum pedido registrado.</p> : <div className={styles.tableWrap}><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Itens</th><th>Entrega</th><th>Total</th><th>Pagamento</th><th>Ação</th></tr></thead><tbody>
          {orders.map((order) => <tr key={order.id}><td><small>{order.id}</small><br />{new Date(order.created_at).toLocaleString('pt-BR')}</td><td>{order.customer_name}<small>{order.customer_email}</small><small>{order.customer_phone}</small></td><td>{order.items.map((item) => `${item.quantity}x ${item.title} (${item.size})`).join(', ')}</td><td>{order.delivery_method === 'pickup' ? 'Retirada' : `${order.city || ''}/${order.state || ''}`}<small>{order.delivery_estimate}</small></td><td>{money(order.total_cents)}</td><td>{order.method || 'Não informado'}<small>{order.payment_status || order.status}</small></td><td>{order.payment_status === 'pending' && <button onClick={() => void confirmPayment(order)}>Confirmar pagamento</button>}</td></tr>)}
        </tbody></table></div>}
      </section>
    </main>
  );
}
