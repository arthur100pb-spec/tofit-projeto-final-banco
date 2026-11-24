import React, { createContext, useContext, useState, useEffect } from 'react';
import { FavoriteItem } from '../types/ecommerce';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/api';

interface FavoritesContextType {
  favorites: FavoriteItem[];
  isFavoritesOpen: boolean;
  openFavorites: () => void;
  closeFavorites: () => void;
  toggleFavorites: () => void;
  addToFavorites: (product: {
    id: string;
    titulo: string;
    preco: string;
    precoNum: number;
    imagem: string;
    categoria?: string;
  }) => void;
  removeFromFavorites: (id: string) => void;
  toggleFavorite: (product: {
    id: string;
    titulo: string;
    preco: string;
    precoNum: number;
    imagem: string;
    categoria?: string;
  }) => boolean;
  isFavorite: (id: string) => boolean;
  totalFavorites: number;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [remoteReady, setRemoteReady] = useState(false);

  // Chave específica de armazenamento por usuário para garantir privacidade
  const storageKey = user?.email ? `tofit_favs_${user.email}` : 'tofit_favs_guest';

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Atualiza favoritos quando trocar de usuário (login/logout)
  useEffect(() => {
    setRemoteReady(false);
    try {
      const key = user?.email ? `tofit_favs_${user.email}` : 'tofit_favs_guest';
      const saved = localStorage.getItem(key);
      const localFavorites: FavoriteItem[] = saved ? JSON.parse(saved) : [];
      if (!isAuthenticated) {
        setFavorites(localFavorites);
        return;
      }
      apiRequest<{ favorites: FavoriteItem[] }>('/api/favorites')
        .then(async (response) => {
          if (response.favorites.length > 0) setFavorites(response.favorites);
          else if (localFavorites.length > 0) {
            setFavorites(localFavorites);
            await apiRequest<void>('/api/favorites', {
              method: 'PUT',
              body: JSON.stringify({ productIds: localFavorites.map((item) => item.id) }),
            });
          } else setFavorites([]);
        })
        .catch((error) => console.error('Erro ao carregar favoritos:', error))
        .finally(() => setRemoteReady(true));
    } catch {
      setFavorites([]);
    }
  }, [user, isAuthenticated]);

  // Salva no localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (e) {
      console.error('Erro ao salvar favoritos no localStorage:', e);
    }
  }, [favorites, storageKey]);

  useEffect(() => {
    if (!isAuthenticated || !remoteReady) return;
    const timer = window.setTimeout(() => {
      apiRequest<void>('/api/favorites', {
        method: 'PUT',
        body: JSON.stringify({ productIds: favorites.map((item) => item.id) }),
      }).catch((error) => console.error('Erro ao sincronizar favoritos:', error));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [favorites, isAuthenticated, remoteReady]);

  const openFavorites = () => setIsFavoritesOpen(true);
  const closeFavorites = () => setIsFavoritesOpen(false);
  const toggleFavorites = () => setIsFavoritesOpen((prev) => !prev);

  const isFavorite = (id: string) => {
    return favorites.some((item) => item.id === id);
  };

  const addToFavorites = (product: {
    id: string;
    titulo: string;
    preco: string;
    precoNum: number;
    imagem: string;
    categoria?: string;
  }) => {
    setFavorites((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [
        ...prev,
        {
          id: product.id,
          titulo: product.titulo,
          preco: product.preco,
          precoNum: product.precoNum,
          imagem: product.imagem,
          categoria: product.categoria,
        },
      ];
    });
  };

  const removeFromFavorites = (id: string) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleFavorite = (product: {
    id: string;
    titulo: string;
    preco: string;
    precoNum: number;
    imagem: string;
    categoria?: string;
  }): boolean => {
    // Se o cliente não estiver logado, abre a tela de favoritos com a mensagem de login necessária!
    if (!isAuthenticated) {
      setIsFavoritesOpen(true);
      return false;
    }

    if (isFavorite(product.id)) {
      removeFromFavorites(product.id);
      return false;
    } else {
      addToFavorites(product);
      return true;
    }
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isFavoritesOpen,
        openFavorites,
        closeFavorites,
        toggleFavorites,
        addToFavorites,
        removeFromFavorites,
        toggleFavorite,
        isFavorite,
        totalFavorites: favorites.length,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites deve ser usado dentro de um FavoritesProvider');
  }
  return context;
};
