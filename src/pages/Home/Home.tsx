import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import styles from './Home.module.scss';
import {
  FaPause,
  FaPlay,
  FaHeart,
  FaRegHeart,
  FaBagShopping,
  FaArrowRight,
  FaArrowLeft,
} from 'react-icons/fa6';
import { useFavorites } from '../../context/FavoritesContext';
import { useCart } from '../../context/CartContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { categoriasHomeData, ProdutoItem } from '../../data/produtosData';
import { useCatalog } from '../../context/CatalogContext';

const bannersData = [
  {
    url: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1793650049/aaarbvo6ojooqr6tatjo.png',
    titulo: 'Nova Coleção Fitness Tô fiT',
    alt: 'Banner promocional Tô fiT: Nova coleção de Blusa',
  },
  {
    url: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1793650244/atid3kexf24jzwihzohf.png',
    titulo: 'Moda Fitness Inclusiva - Do Slim ao Plus Size',
    alt: 'Banner promocional Tô fiT: Moda fitness inclusiva feminina valorizando todos os corpos, com modelos anatômicos do tamanho Slim ao Plus Size.',
  },
];

export function Home() {
  const [indexBanner, setIndexBanner] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const { isAccessibilityOpen, speakText } = useVoiceReader();
  const { produtos: produtosCatalogo } = useCatalog();
  const carrosselCategoriasRef = useRef<HTMLUListElement>(null);
  const carrosselNovidadesRef = useRef<HTMLDivElement>(null);

  const scrollCategorias = (direcao: 'left' | 'right') => {
    if (carrosselCategoriasRef.current) {
      const deslocamento = 300;
      carrosselCategoriasRef.current.scrollBy({
        left: direcao === 'right' ? deslocamento : -deslocamento,
        behavior: 'smooth',
      });
    }
  };

  const scrollNovidades = (direcao: 'left' | 'right') => {
    if (carrosselNovidadesRef.current) {
      const deslocamento = 360;
      carrosselNovidadesRef.current.scrollBy({
        left: direcao === 'right' ? deslocamento : -deslocamento,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    if (!isAutoPlay) return;

    const timer = setInterval(() => {
      setIndexBanner((prev) => (prev + 1) % bannersData.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isAutoPlay]);

  const currentBanner = bannersData[indexBanner];

  const toggleAutoPlay = () => {
    setIsAutoPlay((prev) => !prev);
  };

  const handleToggleFavorite = (produto: ProdutoItem) => {
    const isNowFav = toggleFavorite({
      id: produto.id,
      titulo: produto.titulo,
      preco: produto.preco,
      precoNum: produto.precoNum,
      imagem: produto.imagem,
      categoria: produto.categoria,
    });

    if (isAccessibilityOpen) {
      speakText(
        isNowFav
          ? `${produto.titulo} foi adicionado aos seus favoritos.`
          : `${produto.titulo} foi removido dos seus favoritos.`
      );
    }
  };

  const handleQuickAddToCart = (produto: ProdutoItem, tamanhoEscolhido?: string) => {
    const tam = tamanhoEscolhido || produto.tamanhos[0];
    addToCart(
      {
        id: produto.id,
        titulo: produto.titulo,
        preco: produto.preco,
        precoNum: produto.precoNum,
        imagem: produto.imagem,
      },
      tam,
      1
    );

    if (isAccessibilityOpen) {
      speakText(`${produto.titulo} tamanho ${tam} adicionado à sacola.`);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className={styles.principal}>
      <section
        className={styles.carrosselContainer}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Destaques e promoções da Tô fiT"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={indexBanner}
            src={currentBanner.url}
            alt={currentBanner.alt}
            className={styles.banner}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        </AnimatePresence>

        <div
          className={styles.indicadores}
          role="tablist"
          aria-label="Seleção de banners em destaque"
        >
          <button
            type="button"
            className={styles.carouselControlBtn}
            onClick={toggleAutoPlay}
            aria-label={
              isAutoPlay
                ? 'Pausar rotação automática de banners'
                : 'Iniciar rotação automática de banners'
            }
            title={isAutoPlay ? 'Pausar carrossel' : 'Iniciar carrossel'}
          >
            {isAutoPlay ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
          </button>

          {bannersData.map((banner, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === indexBanner}
              aria-label={`Banner ${i + 1} de ${bannersData.length}: ${banner.titulo}`}
              className={`${styles.bolinha} ${i === indexBanner ? styles.ativa : ''}`}
              onClick={() => setIndexBanner(i)}
            />
          ))}
        </div>
      </section>

      {/* Seção Compre por Categoria (Inspirada no design DLK) */}
      <section
        className={styles.secaoComprePorCategoria}
        aria-labelledby="titulo-compre-categoria"
      >
        <header className={styles.cabecalhoCategoriaHome}>
          <h2 id="titulo-compre-categoria" className={styles.tituloCompreCategoria}>
            Compre por categoria
          </h2>
          <div className={styles.controlesCarrossel}>
            <button
              type="button"
              className={styles.btnSetaCarrossel}
              onClick={() => scrollCategorias('left')}
              aria-label="Ver categorias anteriores"
              title="Categorias anteriores"
            >
              <FaArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.btnSetaCarrossel}
              onClick={() => scrollCategorias('right')}
              aria-label="Ver mais categorias"
              title="Próximas categorias"
            >
              <FaArrowRight aria-hidden="true" />
            </button>
          </div>
        </header>

        <nav aria-label="Navegar por categorias em destaque" className={styles.navCategoriasHome}>
          <ul ref={carrosselCategoriasRef} className={styles.listaCardsCategoria}>
            {categoriasHomeData.map((cat) => (
              <li key={cat.id} className={styles.itemCardCategoria}>
                <Link
                  to={`/categorias/${cat.linhaDefault}/${cat.slug}`}
                  className={styles.linkCardCategoria}
                >
                  <figure className={styles.figuraCategoria}>
                    {cat.imagem ? (
                      <img
                        src={cat.imagem}
                        alt={cat.alt}
                        loading="lazy"
                        className={styles.fotoCategoria}
                      />
                    ) : (
                      <div className={styles.placeholderCategoria} aria-label={cat.nome}>
                        <span className={styles.placeholderTexto}>{cat.nome}</span>
                      </div>
                    )}
                    <figcaption className={styles.legendaCategoria}>
                      {cat.nome}
                    </figcaption>
                  </figure>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section
        id="vitrine"
        className={styles.secaoNovidades}
        aria-labelledby="titulo-novidades"
      >
        <header className={styles.cabecalhoSecaoNovidades}>
          <h2 id="titulo-novidades" className={styles.tituloSecao}>
            Novidades
          </h2>

          <div className={styles.controlesCarrossel}>
            <button
              type="button"
              className={styles.btnSetaCarrossel}
              onClick={() => scrollNovidades('left')}
              aria-label="Ver produtos anteriores"
              title="Produtos anteriores"
            >
              <FaArrowLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.btnSetaCarrossel}
              onClick={() => scrollNovidades('right')}
              aria-label="Ver mais produtos"
              title="Próximos produtos"
            >
              <FaArrowRight aria-hidden="true" />
            </button>
          </div>
        </header>

        <div ref={carrosselNovidadesRef} className={styles.vitrine}>
          {produtosCatalogo.map((produto) => {
            const favoriteActive = isFavorite(produto.id);

            return (
              <article
                key={produto.id}
                className={styles.card}
                aria-labelledby={`produto-titulo-${produto.id}`}
              >
                <div className={styles.fotoContainer}>
                  <Link
                    to={`/produto/${produto.id}`}
                    className={styles.linkFoto}
                    aria-label={`Ver detalhes de ${produto.titulo}`}
                  >
                    <img
                      src={produto.imagem}
                      alt={produto.descri}
                      className={styles.foto}
                      loading="lazy"
                    />
                  </Link>

                  {/* Botões Flutuantes no Canto Inferior Direito da Foto (Estilo DLK) */}
                  <div className={styles.acoesFlutuantes}>
                    <button
                      type="button"
                      className={styles.btnAcaoCard}
                      onClick={() => handleToggleFavorite(produto)}
                      aria-label={
                        favoriteActive
                          ? `Remover ${produto.titulo} dos favoritos`
                          : `Salvar ${produto.titulo} nos favoritos`
                      }
                      title={favoriteActive ? 'Remover dos favoritos' : 'Favoritar produto'}
                    >
                      {favoriteActive ? (
                        <FaHeart aria-hidden="true" style={{ color: '#ef4444' }} />
                      ) : (
                        <FaRegHeart aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      className={styles.btnAcaoCard}
                      onClick={() => handleQuickAddToCart(produto)}
                      title="Adicionar à sacola"
                      aria-label={`Adicionar ${produto.titulo} à sacola`}
                    >
                      <FaBagShopping aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Informações Clean estilo DLK */}
                <div className={styles.conteudo}>
                  <span className={styles.skuTexto}>{produto.sku}</span>

                  <h3 id={`produto-titulo-${produto.id}`} className={styles.titulo}>
                    <Link to={`/produto/${produto.id}`}>{produto.titulo}</Link>
                  </h3>

                  {produto.precoAntigo && (
                    <span className={styles.precoAntigo} aria-hidden="true">
                      {produto.precoAntigo}
                    </span>
                  )}

                  <div className={styles.precosLinha}>
                    <span className={styles.preco}>{produto.preco}</span>
                    {produto.descontoPix && (
                      <span className={styles.tagPix}>{produto.descontoPix}</span>
                    )}
                  </div>

                  <p className={styles.parcelamento}>{produto.parcelamento}</p>

                  {/* Pílulas de Tamanhos Disponíveis */}
                  <div
                    className={styles.tamanhosDisponiveis}
                    role="group"
                    aria-label={`Tamanhos disponíveis para ${produto.titulo}`}
                  >
                    {produto.tamanhos.map((tam) => (
                      <button
                        key={tam}
                        type="button"
                        className={styles.tamPill}
                        onClick={() => handleQuickAddToCart(produto, tam)}
                        title={`Adicionar tamanho ${tam} à sacola`}
                        aria-label={`Tamanho ${tam}`}
                      >
                        {tam}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
