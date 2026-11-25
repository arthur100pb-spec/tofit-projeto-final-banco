import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { FaBarcode, FaCreditCard, FaLocationDot, FaPix, FaTruckFast } from 'react-icons/fa6';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { apiRequest } from '../../services/api';
import { CheckoutResponse } from '../../types/ecommerce';
import styles from './checkout.module.scss';

type PaymentMethod = 'pix' | 'card' | 'boleto';
type DeliveryMethod = 'delivery' | 'pickup';

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const onlyDigits = (value: string, length: number) => value.replace(/\D/g, '').slice(0, length);

export default function Checkout() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const {
    items, subtotal, discountAmount, shipping: cartShipping, totalItems,
    appliedCoupon, applyCoupon, removeCoupon, clearCart,
  } = useCart();
  const { isAccessibilityOpen, speakText } = useVoiceReader();
  const [couponInput, setCouponInput] = useState(appliedCoupon || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [installments, setInstallments] = useState(1);
  const [result, setResult] = useState<CheckoutResponse | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.nome || '', email: user?.email || '', phone: '', cep: '', street: '',
    number: '', complement: '', neighborhood: '', city: '', state: '',
    cardHolder: '', cardNumber: '', cardExpiry: '', cardCvv: '',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
  });

  const shipping = deliveryMethod === 'pickup' ? 0 : cartShipping;
  const baseTotal = subtotal - discountAmount + shipping;
  const paymentAdjustment = paymentMethod === 'pix'
    ? -(baseTotal * 0.05)
    : paymentMethod === 'card' && installments > 3
      ? baseTotal * 0.0179 * (installments - 3)
      : 0;
  const finalTotal = Math.max(0, baseTotal + paymentAdjustment);
  const deliveryEstimate = useMemo(() => {
    if (deliveryMethod === 'pickup') return 'Retirada disponível em até 1 dia útil';
    if (form.cep.replace(/\D/g, '').length !== 8) return 'Informe o CEP para calcular o prazo';
    const uf = form.state.trim().toUpperCase();
    const north = ['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'];
    const northeast = ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'];
    const centerWest = ['DF', 'GO', 'MT', 'MS'];
    const southeast = ['ES', 'MG', 'RJ', 'SP'];
    const south = ['PR', 'RS', 'SC'];
    const range = uf === 'AL' ? [2, 4]
      : northeast.includes(uf) ? [3, 6]
        : southeast.includes(uf) || south.includes(uf) ? [5, 8]
          : centerWest.includes(uf) ? [6, 9]
            : north.includes(uf) ? [8, 12]
              : [5, 10];
    return `Entrega simulada para ${uf || 'a região informada'} em ${range[0]} a ${range[1]} dias úteis`;
  }, [deliveryMethod, form.cep, form.state]);

  useEffect(() => {
    if (!user) return;
    setForm((current) => ({
      ...current,
      name: current.name || user.nome,
      email: current.email || user.email,
    }));
  }, [user]);

  if (isLoading) return <main id="main-content" className={styles.page}><p>Carregando pagamento...</p></main>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const update = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const handleCoupon = () => {
    const response = applyCoupon(couponInput);
    if (isAccessibilityOpen) speakText(response.message);
    if (!response.success) setError(response.message);
    else setError('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await apiRequest<CheckoutResponse>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((item) => ({ id: item.id, tamanho: item.tamanho, quantidade: item.quantidade })),
          coupon: appliedCoupon,
          customer: { name: form.name, email: form.email, phone: onlyDigits(form.phone, 11) },
          delivery: {
            method: deliveryMethod, cep: onlyDigits(form.cep, 8), street: form.street,
            number: form.number, complement: form.complement, neighborhood: form.neighborhood,
            city: form.city, state: form.state.toUpperCase(), estimate: deliveryEstimate,
          },
          payment: {
            method: paymentMethod, installments,
            dueDate: paymentMethod === 'boleto' ? form.dueDate : undefined,
            card: paymentMethod === 'card' ? {
              holder: form.cardHolder, number: onlyDigits(form.cardNumber, 19),
              expiry: form.cardExpiry, cvv: onlyDigits(form.cardCvv, 4),
            } : undefined,
          },
        }),
      });
      setResult(response);
      clearCart();
      if (isAccessibilityOpen) speakText(`Pedido concluído. Total ${money(response.order.totalCents / 100)}. ${response.academicNotice}`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Não foi possível concluir o pedido.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && !result) {
    return <main id="main-content" tabIndex={-1} className={styles.page}>
      <section className={styles.empty}><h1>Sua sacola está vazia</h1><p>Adicione produtos antes de finalizar a compra.</p><Link to="/">Voltar à loja</Link></section>
    </main>;
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <header className={styles.hero}>
        <p>Finalização segura e demonstrativa</p>
        <h1>Pagamento e entrega</h1>
        <span>Preencha os dados abaixo. Nenhuma cobrança financeira real será realizada.</span>
      </header>

      {!result ? <form className={styles.checkoutGrid} onSubmit={submit}>
        <div className={styles.formColumn}>
          <fieldset className={styles.card}>
            <legend>1. Dados de contato</legend>
            <div className={styles.fields}>
              <label>Nome completo<input required autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} /></label>
              <label>E-mail<input required type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></label>
              <label>Telefone<input required inputMode="tel" autoComplete="tel" placeholder="(82) 99999-9999" value={form.phone} onChange={(e) => update('phone', e.target.value)} /></label>
            </div>
          </fieldset>

          <fieldset className={styles.card}>
            <legend><FaLocationDot aria-hidden="true" /> 2. Entrega</legend>
            <div className={styles.choiceRow}>
              <label><input type="radio" name="delivery" checked={deliveryMethod === 'delivery'} onChange={() => setDeliveryMethod('delivery')} /> Receber no endereço</label>
              <label><input type="radio" name="delivery" checked={deliveryMethod === 'pickup'} onChange={() => setDeliveryMethod('pickup')} /> Retirar na loja</label>
            </div>
            {deliveryMethod === 'delivery' && <div className={styles.fields}>
              <label>CEP<input required inputMode="numeric" autoComplete="postal-code" value={form.cep} onChange={(e) => update('cep', onlyDigits(e.target.value, 8))} /></label>
              <label className={styles.wide}>Rua ou avenida<input required autoComplete="street-address" value={form.street} onChange={(e) => update('street', e.target.value)} /></label>
              <label>Número<input required value={form.number} onChange={(e) => update('number', e.target.value)} /></label>
              <label>Complemento<input value={form.complement} onChange={(e) => update('complement', e.target.value)} /></label>
              <label>Bairro<input required value={form.neighborhood} onChange={(e) => update('neighborhood', e.target.value)} /></label>
              <label>Cidade<input required autoComplete="address-level2" value={form.city} onChange={(e) => update('city', e.target.value)} /></label>
              <label>Estado (UF)<input required maxLength={2} autoComplete="address-level1" value={form.state} onChange={(e) => update('state', e.target.value)} /></label>
            </div>}
            <p className={styles.estimate} role="status"><FaTruckFast aria-hidden="true" /> {deliveryEstimate}</p>
          </fieldset>

          <fieldset className={styles.card}>
            <legend>3. Forma de pagamento</legend>
            <div className={styles.paymentChoices}>
              <label className={paymentMethod === 'pix' ? styles.selected : ''}><input type="radio" name="payment" checked={paymentMethod === 'pix'} onChange={() => setPaymentMethod('pix')} /><FaPix aria-hidden="true" /> Pix <small>5% de desconto</small></label>
              <label className={paymentMethod === 'card' ? styles.selected : ''}><input type="radio" name="payment" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} /><FaCreditCard aria-hidden="true" /> Cartão</label>
              <label className={paymentMethod === 'boleto' ? styles.selected : ''}><input type="radio" name="payment" checked={paymentMethod === 'boleto'} onChange={() => setPaymentMethod('boleto')} /><FaBarcode aria-hidden="true" /> Boleto fictício</label>
            </div>
            {paymentMethod === 'card' && <div className={styles.fields}>
              <label className={styles.wide}>Nome impresso no cartão<input required autoComplete="cc-name" value={form.cardHolder} onChange={(e) => update('cardHolder', e.target.value)} /></label>
              <label className={styles.wide}>Número do cartão simulado<input required inputMode="numeric" autoComplete="cc-number" value={form.cardNumber} onChange={(e) => update('cardNumber', onlyDigits(e.target.value, 19))} /></label>
              <label>Validade<input required placeholder="MM/AA" autoComplete="cc-exp" value={form.cardExpiry} onChange={(e) => update('cardExpiry', e.target.value)} /></label>
              <label>CVV<input required inputMode="numeric" autoComplete="cc-csc" value={form.cardCvv} onChange={(e) => update('cardCvv', onlyDigits(e.target.value, 4))} /></label>
              <label>Parcelamento<select value={installments} onChange={(e) => setInstallments(Number(e.target.value))}>{Array.from({ length: 12 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count}x {count <= 3 ? 'sem juros' : 'com juros simulados'}</option>)}</select></label>
            </div>}
            {paymentMethod === 'boleto' && <label className={styles.dueDate}>Data de vencimento<input required type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} max={new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)} value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} /></label>}
            <p className={styles.notice}>Pagamento acadêmico e fictício. Não informe dados de um cartão real.</p>
          </fieldset>
        </div>

        <aside className={styles.summary} aria-labelledby="summary-title">
          <h2 id="summary-title">Resumo do pedido</h2>
          <ul>{items.map((item) => <li key={`${item.id}-${item.tamanho}`}><span>{item.quantidade}x {item.titulo} — {item.tamanho}</span><strong>{money(item.precoNum * item.quantidade)}</strong></li>)}</ul>
          <div className={styles.coupon}><label htmlFor="checkout-coupon">Cupom de desconto</label><div><input id="checkout-coupon" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} /><button type="button" onClick={handleCoupon}>Aplicar</button></div>{appliedCoupon && <button type="button" className={styles.removeCoupon} onClick={() => { removeCoupon(); setCouponInput(''); }}>Remover {appliedCoupon}</button>}</div>
          <dl>
            <div><dt>Produtos ({totalItems})</dt><dd>{money(subtotal)}</dd></div>
            <div><dt>Desconto do cupom</dt><dd>- {money(discountAmount)}</dd></div>
            <div><dt>Frete</dt><dd>{shipping === 0 ? 'Grátis' : money(shipping)}</dd></div>
            <div><dt>{paymentAdjustment < 0 ? 'Desconto Pix' : 'Acréscimo do pagamento'}</dt><dd>{paymentAdjustment < 0 ? '- ' : '+ '}{money(Math.abs(paymentAdjustment))}</dd></div>
            <div className={styles.total}><dt>Total</dt><dd>{money(finalTotal)}</dd></div>
          </dl>
          {paymentMethod === 'card' && <p>{installments}x de {money(finalTotal / installments)}.</p>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button className={styles.finish} disabled={loading} type="submit">{loading ? 'Processando pedido...' : 'Confirmar pedido fictício'}</button>
        </aside>
      </form> : <Receipt result={result} />}
    </main>
  );
}

function Receipt({ result }: { result: CheckoutResponse }) {
  const payment = result.payment;
  return <section className={styles.receipt} aria-labelledby="receipt-title">
    <div className={styles.receiptHeader}><p>Pedido concluído</p><h2 id="receipt-title">Comprovante acadêmico</h2><strong>{result.academicNotice}</strong></div>
    <dl className={styles.receiptSummary}>
      <div><dt>Pedido</dt><dd>{result.order.id}</dd></div><div><dt>Itens e produtos</dt><dd>{money(result.order.subtotalCents / 100)}</dd></div>
      <div><dt>Descontos</dt><dd>- {money(result.order.discountCents / 100)}</dd></div><div><dt>Frete</dt><dd>{money(result.order.shippingCents / 100)}</dd></div>
      <div><dt>Ajuste do pagamento</dt><dd>{money(result.order.paymentAdjustmentCents / 100)}</dd></div><div><dt>Total final</dt><dd>{money(result.order.totalCents / 100)}</dd></div>
    </dl>
    {payment.method === 'boleto_simulado' && <div className={styles.boleto} aria-label="Boleto bancário fictício">
      <header><span className={styles.bank}>Tô fiT Banco Acadêmico</span><strong>000-0</strong><b>{payment.digitable_line}</b></header>
      <p>Pagável somente para demonstração — NÃO POSSUI VALOR FINANCEIRO</p>
      <div className={styles.boletoGrid}><span>Beneficiário<br /><strong>Tô fiT Loja Demonstrativa</strong></span><span>Vencimento<br /><strong>{new Date(payment.due_at).toLocaleDateString('pt-BR')}</strong></span><span>Pedido<br /><strong>{result.order.id}</strong></span><span>Valor do documento<br /><strong>{money(payment.amount_cents / 100)}</strong></span></div>
      <div className={styles.barcode} aria-label={`Código de barras simulado ${payment.barcode}`} />
      <small>BOLETO FICTÍCIO — IMPOSSÍVEL REALIZAR PAGAMENTO.</small>
    </div>}
    {payment.method === 'pix_simulado' && <div className={styles.digitalReceipt}><FaPix aria-hidden="true" /><h3>Pix fictício</h3><p>Código copia e cola demonstrativo:</p><code>{payment.pix_code}</code></div>}
    {payment.method === 'cartao_simulado' && <div className={styles.digitalReceipt}><FaCreditCard aria-hidden="true" /><h3>Cartão simulado</h3><p>Final {payment.card_last4} — {payment.installment_count} parcela(s).</p><strong>Transação apenas demonstrativa.</strong></div>}
    <p className={styles.deliveryResult}><FaTruckFast aria-hidden="true" /> {result.order.deliveryEstimate}</p>
    <Link className={styles.backHome} to="/">Continuar comprando</Link>
  </section>;
}
