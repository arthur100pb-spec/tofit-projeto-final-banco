import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import styles from './header.module.scss';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useAuth } from '../../context/AuthContext';
import {
  FaUniversalAccess,
  FaBars,
  FaXmark,
  FaRightFromBracket,
  FaHeart,
  FaBagShopping,
  FaChevronDown,
  FaRegUser,
  FaRegHeart,
} from 'react-icons/fa6';

const categoriasMenu = [
  { label: 'Blusa', slug: 'Blusa' },
  { label: 'Top', slug: 'Top' },
  { label: 'Short', slug: 'Short' },
  { label: 'Conjunto de Calça', slug: 'Conjunto De Calça' },
  { label: 'Conjunto de short', slug: 'Conjunto De Short'},
  { label: 'Macaquinho', slug: 'Macaquinho' },
  { label: 'Macacão', slug: 'Macacão' },
];

export function Header() {
  const { isAccessibilityOpen, toggleAccessibility, speakText } = useVoiceReader();
  const { openCart, totalItems } = useCart();
  const { openFavorites, totalFavorites } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'slim' | 'plus' | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsUserDropdownOpen(false);
        setActiveDropdown(null);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsUserDropdownOpen(false);
      }
      if (
        navRef.current &&
        !navRef.current.contains(e.target as Node)
      ) {
        setActiveDropdown(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    if (isAccessibilityOpen) {
      speakText('Você saiu da sua conta.');
    }
  };

  const toggleDropdown = (tipo: 'slim' | 'plus') => {
    setActiveDropdown((prev) => (prev === tipo ? null : tipo));
  };

  return (
    <div className={styles.stickyShell}>
      <aside className={styles.divspan} aria-label="Aviso promocional da Tô fiT">
        <span>10% OFF na primeira compra | Use o cupom: <strong>PRIMEIRA10</strong></span>
      </aside>

      <header className={styles.cabeçalho} role="banner">
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.hamburgerBtn}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="menu-principal"
            aria-label={isMobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {isMobileMenuOpen ? <FaXmark aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>

          <h1>
            <Link
              to="/"
              onClick={closeMobileMenu}
              title="Página Inicial da Tô fiT"
              aria-label="Tô fiT Moda Fitness - Ir para a página inicial"
            >
              Tô fiT
            </Link>
          </h1>
        </div>

        <div
          className={`${styles.backdrop} ${isMobileMenuOpen ? styles.backdropOpen : ''}`}
          onClick={closeMobileMenu}
          aria-hidden="true"
        />

        <nav
          id="menu-principal"
          ref={navRef}
          className={`${styles.navMenu} ${isMobileMenuOpen ? styles.menuOpen : ''}`}
          aria-label="Menu principal de navegação"
        >

          <div className={styles.mobileDrawerHeader}>
            <span>Menu Tô fiT</span>
            <button
              type="button"
              className={styles.closeDrawerBtn}
              onClick={closeMobileMenu}
              aria-label="Fechar menu"
            >
              <FaXmark aria-hidden="true" />
            </button>
          </div>

          <ul className={styles.linksnav}>
        
            <li
              className={`${styles.hasDropdown} ${activeDropdown === 'slim' ? styles.dropdownOpen : ''}`}
              onMouseEnter={() => {
          
                if (window.innerWidth > 768) setActiveDropdown('slim');
              }}
              onMouseLeave={() => {
                if (window.innerWidth > 768) setActiveDropdown(null);
              }}
            >
              <button
                type="button"
                className={styles.dropdownTrigger}
                onClick={() => toggleDropdown('slim')}
                aria-expanded={activeDropdown === 'slim'}
                aria-haspopup="true"
                aria-label="Linha Slim - Abrir categorias"
              >
                <span>Slim</span>
                <FaChevronDown
                  className={`${styles.chevron} ${activeDropdown === 'slim' ? styles.chevronRotated : ''}`}
                  aria-hidden="true"
                />
              </button>

              <div
                className={`${styles.dropdownMenu} ${activeDropdown === 'slim' ? styles.menuVisible : ''}`}
                role="menu"
                aria-label="Categorias Linha Slim"
              >
                <div className={styles.dropdownHeader}>Categorias Slim</div>
                <ul>
                  {categoriasMenu.map((cat) => (
                    <li key={cat.slug} role="none">
                      <Link
                        to={`/categorias/slim/${cat.slug}`}
                        role="menuitem"
                        onClick={closeMobileMenu}
                        className={styles.dropdownItemLink}
                      >
                        {cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li
              className={`${styles.hasDropdown} ${activeDropdown === 'plus' ? styles.dropdownOpen : ''}`}
              onMouseEnter={() => {
                if (window.innerWidth > 768) setActiveDropdown('plus');
              }}
              onMouseLeave={() => {
                if (window.innerWidth > 768) setActiveDropdown(null);
              }}
            >
              <button
                type="button"
                className={styles.dropdownTrigger}
                onClick={() => toggleDropdown('plus')}
                aria-expanded={activeDropdown === 'plus'}
                aria-haspopup="true"
                aria-label="Linha Plus Size - Abrir categorias"
              >
                <span>Plus Size</span>
                <FaChevronDown
                  className={`${styles.chevron} ${activeDropdown === 'plus' ? styles.chevronRotated : ''}`}
                  aria-hidden="true"
                />
              </button>

              <div
                className={`${styles.dropdownMenu} ${activeDropdown === 'plus' ? styles.menuVisible : ''}`}
                role="menu"
                aria-label="Categorias Linha Plus Size"
              >
                <div className={styles.dropdownHeader}>Categorias Plus Size</div>
                <ul>
                  {categoriasMenu.map((cat) => (
                    <li key={cat.slug} role="none">
                      <Link
                        to={`/categorias/plus/${cat.slug}`}
                        role="menuitem"
                        onClick={closeMobileMenu}
                        className={styles.dropdownItemLink}
                      >
                        {cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li>
              <Link to="/Trocas#trocas-devolucoes" onClick={closeMobileMenu} title="Políticas da Loja">
                Políticas da Loja
              </Link>
            </li>
            <li>
              <Link to="/Sobre" onClick={closeMobileMenu} title="Sobre a Tô fiT">
                Sobre
              </Link>
            </li>
          </ul>
        </nav>

        <div className={styles.iconsnav}>
          <button
            type="button"
            className={`${styles.accessIconBtn} ${isAccessibilityOpen ? styles.active : ''}`}
            onClick={toggleAccessibility}
            aria-expanded={isAccessibilityOpen}
            aria-controls="leitor-de-voz"
            aria-label={
              isAccessibilityOpen
                ? 'Fechar painel de acessibilidade e leitor de voz'
                : 'Abrir ferramentas de acessibilidade e leitor de voz (Atalho: Alt + A)'
            }
            title="Acessibilidade e Leitor de Voz"
          >
            <FaUniversalAccess className={styles.accessIconSvg} aria-hidden="true" />
          </button>

          {isAuthenticated ? (
            <div className={styles.userWrapper} ref={dropdownRef}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setIsUserDropdownOpen((prev) => !prev)}
                aria-expanded={isUserDropdownOpen}
                aria-label={`Menu de ${user?.nome || 'usuário conectado'}`}
                title={`Conectado como ${user?.nome || 'cliente'}`}
              >
                <FaRegUser aria-hidden="true" className={styles.headerIconSvg} />
                <span className={styles.userOnlineDot} title="Online" />
              </button>

              {isUserDropdownOpen && (
                <div className={styles.userMenuDropdown} role="menu">
                  <div className={styles.userNameText}>
                    Olá, <strong>{user?.nome}</strong>
                  </div>
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className={styles.dropdownItem}
                      onClick={() => setIsUserDropdownOpen(false)}
                      role="menuitem"
                    >
                      <span>Painel administrativo</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    className={styles.dropdownItem}
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      openFavorites();
                    }}
                    role="menuitem"
                  >
                    <FaHeart aria-hidden="true" style={{ color: '#ef4444' }} />
                    <span>Meus Favoritos</span>
                  </button>
                  <button
                    type="button"
                    className={styles.dropdownItem}
                    onClick={() => {
                      setIsUserDropdownOpen(false);
                      openCart();
                    }}
                    role="menuitem"
                  >
                    <FaBagShopping aria-hidden="true" style={{ color: '#ffffff' }} />
                    <span>Minha Sacola</span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.dropdownItem} ${styles.logout}`}
                    onClick={handleLogout}
                    role="menuitem"
                  >
                    <FaRightFromBracket aria-hidden="true" />
                    <span>Sair da conta</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              onClick={closeMobileMenu}
              className={styles.iconBtn}
              title="Entrar ou Cadastrar"
              aria-label="Minha conta: Entrar ou cadastrar"
            >
              <FaRegUser aria-hidden="true" className={styles.headerIconSvg} />
            </Link>
          )}

          
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => {
              openFavorites();
            }}
            title="Favoritos"
            aria-label={`Ver produtos favoritos (${isAuthenticated ? totalFavorites : 0} itens salvos)`}
          >
            <FaRegHeart aria-hidden="true" className={styles.headerIconSvg} />
            {isAuthenticated && totalFavorites > 0 && (
              <span className={`${styles.badgeCount} ${styles.badgeFav}`}>
                {totalFavorites}
              </span>
            )}
          </button>

          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => {
              openCart();
            }}
            title="Carrinho de Compras"
            aria-label={`Ver carrinho de compras (${totalItems} produtos adicionados)`}
          >
            <FaBagShopping aria-hidden="true" className={styles.headerIconSvg} />
            {totalItems > 0 && (
              <span className={styles.badgeCount}>
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>
    </div>
  );
}
