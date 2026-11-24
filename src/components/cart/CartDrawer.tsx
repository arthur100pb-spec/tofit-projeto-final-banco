import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { useAuth } from '../../context/AuthContext';
import styles from './cartDrawer.module.scss';
import {
  FaXmark,
  FaBagShopping,
  FaTrashCan,
  FaPlus,
  FaMinus,
  FaTag,
  FaCreditCard,
  FaTruckFast,
} from 'react-icons/fa6';

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shipping,
    total,
    totalItems,
  } = useCart();

  const { isAccessibilityOpen, speakText } = useVoiceReader();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);

  const drawerRef = useRef<HTMLDivElement>(null);

  // Fecha o carrinho com a tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, closeCart]);

  // Bloqueia rolagem do body quando o carrinho estiver aberto
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
      if (isAccessibilityOpen) {
        speakText(
          `Carrinho de compras aberto com ${totalItems} itens. Total: R$ ${total
            .toFixed(2)
            .replace('.', ',')}`
        );
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen, totalItems, total, isAccessibilityOpen, speakText]);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput);
    setCouponFeedback(res);

    if (isAccessibilityOpen) {
      speakText(res.message);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponFeedback(null);
    setCouponInput('');
    if (isAccessibilityOpen) {
      speakText('Cupom de desconto removido.');
    }
  };

  const handleCheckoutClick = () => {
    if (!isAuthenticated) {
      closeCart();
      navigate('/login');
      if (isAccessibilityOpen) speakText('Faça login ou crie sua conta antes de finalizar a compra.');
      return;
    }
    closeCart();
    navigate('/checkout');
    if (isAccessibilityOpen) {
      speakText(`Página de pagamento aberta. Total atual de R$ ${total.toFixed(2).replace('.', ',')}.`);
    }
  };

  return (
    <>
      {/* Fundo escurecido e desfocado */}
      <div
        className={`${styles.backdrop} ${isCartOpen ? styles.open : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Menu suspenso / Gaveta deslizante */}
      <aside
        ref={drawerRef}
        className={`${styles.drawer} ${isCartOpen ? styles.open : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de Compras"
      >
        {/* Cabeçalho do menu suspenso */}
        <header className={styles.header}>
          <div className={styles.titleArea}>
            <FaBagShopping className={styles.iconBag} aria-hidden="true" />
            <h2>Sua Sacola</h2>
            <span className={styles.badgeCount}>
              {totalItems} {totalItems === 1 ? 'item' : 'itens'}
            </span>
            {items.length > 0 && (
              <button
                type="button"
                className={styles.clearAllBtn}
                onClick={() => {
                  clearCart();
                  if (isAccessibilityOpen) {
                    speakText('Sacola esvaziada.');
                  }
                }}
                aria-label="Esvaziar toda a sacola de compras"
              >
                Limpar
              </button>
            )}
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeCart}
            aria-label="Fechar carrinho de compras (Tecla Escape)"
          >
            <FaXmark aria-hidden="true" />
          </button>
        </header>

        {/* Faixa dinâmica de Frete Grátis */}
        <div className={styles.freeShippingBanner}>
          <FaTruckFast aria-hidden="true" />
          <span>
            {subtotal >= 150 ? (
              <strong>Parabéns! Você ganhou Frete Grátis! 🎉</strong>
            ) : (
              <>
                Faltam{' '}
                <strong>
                  R$ {(150 - subtotal).toFixed(2).replace('.', ',')}
                </strong>{' '}
                para você ganhar <strong>Frete Grátis</strong>!
              </>
            )}
          </span>
        </div>

        {/* Corpo do carrinho: itens ou estado vazio */}
        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <FaBagShopping className={styles.emptyIcon} aria-hidden="true" />
              <h3>Sua sacola está vazia</h3>
              <p>
                Você ainda não escolheu nenhuma peça. Confira os lançamentos da
                nossa coleção e monte seu look fitness!
              </p>
              <button
                type="button"
                className={styles.shopBtn}
                onClick={closeCart}
              >
                Continuar Comprando
              </button>
            </div>
          ) : (
            <ul className={styles.itemList}>
              {items.map((item) => (
                <li
                  key={`${item.id}-${item.tamanho}`}
                  className={styles.itemCard}
                >
                  <img
                    src={item.imagem}
                    alt={item.titulo}
                    className={styles.itemImg}
                  />

                  <div className={styles.itemInfo}>
                    <h4 className={styles.itemTitle}>{item.titulo}</h4>
                    <div className={styles.itemMeta}>
                      <span>Tamanho:</span>
                      <span className={styles.sizeBadge}>{item.tamanho}</span>
                    </div>
                    <span className={styles.itemPrice}>{item.preco}</span>
                  </div>

                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => {
                        removeFromCart(item.id, item.tamanho);
                        if (isAccessibilityOpen) {
                          speakText(
                            `${item.titulo} tamanho ${item.tamanho} removido da sacola.`
                          );
                        }
                      }}
                      title="Remover item da sacola"
                      aria-label={`Remover ${item.titulo} tamanho ${item.tamanho} da sacola`}
                    >
                      <FaTrashCan aria-hidden="true" />
                    </button>

                    <div
                      className={styles.qtyControl}
                      role="group"
                      aria-label={`Alterar quantidade de ${item.titulo}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.tamanho, -1)
                        }
                        aria-label="Diminuir uma unidade"
                      >
                        <FaMinus aria-hidden="true" />
                      </button>

                      <span aria-live="polite">{item.quantidade}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.id, item.tamanho, 1)
                        }
                        aria-label="Aumentar uma unidade"
                      >
                        <FaPlus aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Rodapé com Cupom, Resumo e Botão de Finalizar */}
        {items.length > 0 && (
          <footer className={styles.footer}>
            {/* Seção de cupom de desconto */}
            <div className={styles.couponSection}>
              <form onSubmit={handleApplyCoupon} className={styles.couponForm}>
                <input
                  type="text"
                  placeholder="Cupom (ex: PRIMEIRA10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  aria-label="Código do cupom de desconto"
                />
                <button type="submit">Aplicar</button>
              </form>

              {appliedCoupon && (
                <div className={styles.couponMsgSuccess}>
                  <span>
                    <FaTag aria-hidden="true" /> Cupom {appliedCoupon} aplicado!
                  </span>
                  <button type="button" onClick={handleRemoveCoupon}>
                    Remover
                  </button>
                </div>
              )}

              {couponFeedback && !appliedCoupon && (
                <div className={styles.couponMsgError}>
                  {couponFeedback.message}
                </div>
              )}
            </div>

            {/* Resumo de valores */}
            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>Subtotal:</span>
                <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>

              {discountAmount > 0 && (
                <div className={`${styles.summaryRow} ${styles.discount}`}>
                  <span>Desconto cupom:</span>
                  <span>- R$ {discountAmount.toFixed(2).replace('.', ',')}</span>
                </div>
              )}

              <div
                className={`${styles.summaryRow} ${
                  shipping === 0 ? styles.shippingFree : ''
                }`}
              >
                <span>Frete:</span>
                <span>
                  {shipping === 0
                    ? 'Grátis'
                    : `R$ ${shipping.toFixed(2).replace('.', ',')}`}
                </span>
              </div>

              <div className={styles.totalRow}>
                <span>Total:</span>
                <span>R$ {total.toFixed(2).replace('.', ',')}</span>
              </div>

              <p className={styles.installmentText}>
                ou em até 3x de R$ {(total / 3).toFixed(2).replace('.', ',')} sem
                juros
              </p>
            </div>

            {/* Botão de Finalização / Checkout */}
            <button
              type="button"
              className={styles.checkoutBtn}
              onClick={handleCheckoutClick}
              aria-label="Finalizar compra e prosseguir para o pagamento"
            >
              <FaCreditCard aria-hidden="true" />
              <span>Finalizar Compra</span>
            </button>
          </footer>
        )}
      </aside>

    </>
  );
};
