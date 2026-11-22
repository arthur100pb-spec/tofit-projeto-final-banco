import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import styles from './favoritesDrawer.module.scss';
import {
  FaXmark,
  FaHeart,
  FaTrashCan,
  FaBagShopping,
  FaLock,
  FaArrowRight,
  FaRegHeart,
} from 'react-icons/fa6';

export const FavoritesDrawer: React.FC = () => {
  const {
    favorites,
    isFavoritesOpen,
    closeFavorites,
    removeFromFavorites,
    totalFavorites,
  } = useFavorites();

  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { isAccessibilityOpen, speakText } = useVoiceReader();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Fecha o menu suspenso de favoritos com a tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFavoritesOpen) {
        closeFavorites();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFavoritesOpen, closeFavorites]);

  // Bloqueia rolagem do body quando aberto e anuncia no leitor de voz
  useEffect(() => {
    if (isFavoritesOpen) {
      document.body.style.overflow = 'hidden';
      if (isAccessibilityOpen) {
        if (!isAuthenticated) {
          speakText(
            'Área de favoritos restrita. Faça login na sua conta para visualizar e salvar seus produtos favoritos.'
          );
        } else {
          speakText(
            `Lista de favoritos aberta com ${totalFavorites} ${
              totalFavorites === 1 ? 'item salvo' : 'itens salvos'
            }.`
          );
        }
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFavoritesOpen, isAuthenticated, totalFavorites, isAccessibilityOpen, speakText]);

  const handleMoveToCart = (item: typeof favorites[0]) => {
    // Adiciona ao carrinho com tamanho padrão 'M'
    addToCart(
      {
        id: item.id,
        titulo: item.titulo,
        preco: item.preco,
        precoNum: item.precoNum,
        imagem: item.imagem,
      },
      'M',
      1
    );

    // Fecha a gaveta de favoritos para que o cliente veja a sacola aberta
    closeFavorites();

    if (isAccessibilityOpen) {
      speakText(`${item.titulo} foi adicionado à sua sacola.`);
    }
  };

  return (
    <>
      {/* Fundo escurecido e desfocado */}
      <div
        className={`${styles.backdrop} ${isFavoritesOpen ? styles.open : ''}`}
        onClick={closeFavorites}
        aria-hidden="true"
      />

      {/* Menu suspenso de favoritos */}
      <aside
        ref={drawerRef}
        className={`${styles.drawer} ${isFavoritesOpen ? styles.open : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Lista de Produtos Favoritos"
      >
        {/* Cabeçalho */}
        <header className={styles.header}>
          <div className={styles.titleArea}>
            <FaHeart className={styles.iconHeart} aria-hidden="true" />
            <h2>Favoritos</h2>
            {isAuthenticated && (
              <span className={styles.badgeCount}>
                {totalFavorites} {totalFavorites === 1 ? 'item' : 'itens'}
              </span>
            )}
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeFavorites}
            aria-label="Fechar lista de favoritos (Tecla Escape)"
          >
            <FaXmark aria-hidden="true" />
          </button>
        </header>

        {/* Faixa com nome do usuário conectado */}
        {isAuthenticated && user && (
          <div className={styles.userWelcomeBar}>
            <span>
              Conta de: <strong>{user.nome}</strong>
            </span>
          </div>
        )}

        {/* Corpo do Menu Suspenso */}
        <div className={styles.body}>
          {/* CASO 1: CLIENTE NÃO ESTÁ LOGADO */}
          {!isAuthenticated ? (
            <div className={styles.notLoggedState}>
              <div className={styles.lockIconWrap}>
                <FaLock className={styles.lockIcon} aria-hidden="true" />
              </div>

              <h3>Entre para ver seus Favoritos</h3>
              <p>
                A lista de favoritos é um recurso exclusivo para clientes cadastrados.
                Conecte-se para salvar e acompanhar seus looks favoritos em qualquer lugar!
              </p>

              <Link
                to="/login"
                className={styles.loginBtn}
                onClick={closeFavorites}
              >
                <span>Fazer Login / Cadastrar</span>
                <FaArrowRight aria-hidden="true" />
              </Link>
            </div>
          ) : /* CASO 2: CLIENTE LOGADO MAS SEM FAVORITOS */
          favorites.length === 0 ? (
            <div className={styles.emptyState}>
              <FaRegHeart className={styles.emptyIcon} aria-hidden="true" />
              <h3>Sua lista está vazia</h3>
              <p>
                Você ainda não favoritou nenhuma peça. Toque no coraçãozinho dos
                produtos da vitrine para salvá-los aqui!
              </p>
              <button
                type="button"
                className={styles.shopBtn}
                onClick={closeFavorites}
              >
                Explorar Lançamentos
              </button>
            </div>
          ) : (
            /* CASO 3: CLIENTE LOGADO COM ITENS FAVORITADOS */
            <ul className={styles.favList}>
              {favorites.map((item) => (
                <li key={item.id} className={styles.favCard}>
                  <img
                    src={item.imagem}
                    alt={item.titulo}
                    className={styles.favImg}
                  />

                  <div className={styles.favInfo}>
                    {item.categoria && (
                      <span className={styles.favCategory}>
                        {item.categoria}
                      </span>
                    )}
                    <h4 className={styles.favTitle}>{item.titulo}</h4>
                    <span className={styles.favPrice}>{item.preco}</span>
                  </div>

                  <div className={styles.favActions}>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => {
                        removeFromFavorites(item.id);
                        if (isAccessibilityOpen) {
                          speakText(`${item.titulo} removido dos favoritos.`);
                        }
                      }}
                      title="Remover dos favoritos"
                      aria-label={`Remover ${item.titulo} dos favoritos`}
                    >
                      <FaTrashCan aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      className={styles.addToCartBtn}
                      onClick={() => handleMoveToCart(item)}
                      aria-label={`Adicionar ${item.titulo} à sacola de compras`}
                    >
                      <FaBagShopping aria-hidden="true" />
                      <span>Adicionar</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
};
