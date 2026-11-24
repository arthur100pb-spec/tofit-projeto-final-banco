import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem } from '../types/ecommerce';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (
    product: { id: string; titulo: string; preco: string; precoNum: number; imagem: string },
    tamanho: string,
    quantidade?: number
  ) => void;
  removeFromCart: (id: string, tamanho: string) => void;
  updateQuantity: (id: string, tamanho: string, delta: number) => void;
  clearCart: () => void;
  appliedCoupon: string | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shipping: number;
  total: number;
  totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'tofit_cart_items';
const COUPON_STORAGE_KEY = 'tofit_cart_coupon';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [remoteReady, setRemoteReady] = useState(false);
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() => {
    try {
      return localStorage.getItem(COUPON_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (!isAuthenticated) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Erro ao salvar carrinho no localStorage:', e);
    }
  }, [items, isAuthenticated]);

  useEffect(() => {
    setRemoteReady(false);
    if (!isAuthenticated || !user) {
      try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        setItems(saved ? JSON.parse(saved) : []);
      } catch {
        setItems([]);
      }
      return;
    }

    apiRequest<{ items: CartItem[] }>('/api/cart')
      .then(async (response) => {
        if (response.items.length > 0) setItems(response.items);
        else if (items.length > 0) {
          await apiRequest<void>('/api/cart', {
            method: 'PUT',
            body: JSON.stringify({ items }),
          });
        }
      })
      .catch((error) => console.error('Erro ao carregar carrinho:', error))
      .finally(() => setRemoteReady(true));
    // A troca do usuário é o gatilho intencional desta hidratação.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !remoteReady) return;
    const timer = window.setTimeout(() => {
      apiRequest<void>('/api/cart', {
        method: 'PUT',
        body: JSON.stringify({ items }),
      }).catch((error) => console.error('Erro ao sincronizar carrinho:', error));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [items, isAuthenticated, remoteReady]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, appliedCoupon);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Erro ao salvar cupom no localStorage:', e);
    }
  }, [appliedCoupon]);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const addToCart = (
    product: { id: string; titulo: string; preco: string; precoNum: number; imagem: string },
    tamanho: string,
    quantidade: number = 1
  ) => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.id === product.id && item.tamanho === tamanho
      );

      if (existingIndex > -1) {
        const nextItems = [...prevItems];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          quantidade: nextItems[existingIndex].quantidade + quantidade,
        };
        return nextItems;
      } else {
        return [
          ...prevItems,
          {
            id: product.id,
            titulo: product.titulo,
            preco: product.preco,
            precoNum: product.precoNum,
            imagem: product.imagem,
            tamanho: tamanho || 'U',
            quantidade: Math.max(1, quantidade),
          },
        ];
      }
    });

    // Abre o carrinho para dar feedback instantâneo ao usuário
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string, tamanho: string) => {
    setItems((prevItems) =>
      prevItems.filter((item) => !(item.id === id && item.tamanho === tamanho))
    );
  };

  const updateQuantity = (id: string, tamanho: string, delta: number) => {
    setItems((prevItems) => {
      return prevItems
        .map((item) => {
          if (item.id === id && item.tamanho === tamanho) {
            const novaQtd = item.quantidade + delta;
            return novaQtd > 0 ? { ...item, quantidade: novaQtd } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const limpo = code.trim().toUpperCase();
    if (limpo === 'PRIMEIRA10') {
      setAppliedCoupon('PRIMEIRA10');
      return { success: true, message: 'Cupom PRIMEIRA10 aplicado! 10% OFF garantido.' };
    }
    if (limpo === 'TOFIT15') {
      setAppliedCoupon('TOFIT15');
      return { success: true, message: 'Cupom TOFIT15 aplicado! 15% OFF concedido.' };
    }
    return { success: false, message: 'Cupom inválido ou expirado.' };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const subtotal = items.reduce((acc, item) => acc + item.precoNum * item.quantidade, 0);

  const discountPercent = appliedCoupon === 'PRIMEIRA10' ? 0.10 : appliedCoupon === 'TOFIT15' ? 0.15 : 0;
  const discountAmount = subtotal * discountPercent;

  // Frete grátis para compras acima de R$ 150,00 ou R$ 15,00 padrão
  const shipping = items.length === 0 ? 0 : subtotal >= 150 ? 0 : 15;

  const total = Math.max(0, subtotal - discountAmount + shipping);

  const totalItems = items.reduce((acc, item) => acc + item.quantidade, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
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
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart deve ser usado dentro de um CartProvider');
  }
  return context;
};
