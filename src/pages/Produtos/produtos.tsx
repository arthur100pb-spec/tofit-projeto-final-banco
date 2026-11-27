import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styles from './produto.module.scss';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { useCatalog } from '../../context/CatalogContext';
import {
  FaBagShopping,
  FaHeart,
  FaRegHeart,
  FaTruckFast,
  FaArrowRotateLeft,
  FaCreditCard,
  FaWind,
  FaShieldHalved,
  FaLayerGroup,
  FaCheck,
} from 'react-icons/fa6';

export function Produtos() {
  const { id } = useParams<{ id: string }>();
  const { produtos: produtosCatalogo } = useCatalog();
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState('');
  const [avisoTamanho, setAvisoTamanho] = useState(false);

  // Obtém o produto diretamente do catálogo oficial, mantendo o fallback no primeiro produto
  const itemCatalogo = (id && produtosCatalogo.find((p) => p.id === id)) || produtosCatalogo[0];
  const modelProdutos = {
    id: itemCatalogo.id,
    titulo: itemCatalogo.titulo,
    sku: itemCatalogo.sku,
    descri: itemCatalogo.descri,
    categoria: itemCatalogo.linha === 'plus' ? 'Linha PLUS' : 'Linha Slim',
    precoAtual: itemCatalogo.preco,
    precoAntigo: itemCatalogo.precoAntigo,
    precoNum: itemCatalogo.precoNum,
    descontoPix: itemCatalogo.descontoPix || '-5% OFF PIX',
    parcelamento: itemCatalogo.parcelamento,
    imagemCor: itemCatalogo.imagem,
    cores: itemCatalogo.cores,
    tamanhos: itemCatalogo.tamanhos,
    compressao: itemCatalogo.compressao,
  };

  const [corAtiva, setCorAtiva] = useState(modelProdutos.cores[0] || '');

  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isAccessibilityOpen, speakText } = useVoiceReader();

  const handleAdicionarAoCarrinho = () => {
    if (!tamanhoSelecionado) {
      setAvisoTamanho(true);
      if (isAccessibilityOpen) {
        speakText('Por favor, selecione um tamanho antes de adicionar à sacola.');
      }
      return;
    }

    setAvisoTamanho(false);
    addToCart(
      {
        id: modelProdutos.id,
        titulo: modelProdutos.titulo,
        preco: modelProdutos.precoAtual,
        precoNum: modelProdutos.precoNum,
        imagem: modelProdutos.imagemCor,
      },
      tamanhoSelecionado,
      1
    );

    if (isAccessibilityOpen) {
      speakText(
        `${modelProdutos.titulo} tamanho ${tamanhoSelecionado} adicionado ao carrinho.`
      );
    }
  };

  const handleFavoritar = () => {
    const isNowFav = toggleFavorite({
      id: modelProdutos.id,
      titulo: modelProdutos.titulo,
      preco: modelProdutos.precoAtual,
      precoNum: modelProdutos.precoNum,
      imagem: modelProdutos.imagemCor,
      categoria: modelProdutos.categoria,
    });

    if (isAccessibilityOpen) {
      speakText(
        isNowFav
          ? `${modelProdutos.titulo} foi adicionado aos favoritos.`
          : `${modelProdutos.titulo} foi removido dos favoritos.`
      );
    }
  };

  const favoritado = isFavorite(modelProdutos.id);

  return (
    <main className={styles.containerProduto} id="main-content" tabIndex={-1}>
      {/* Navegação Breadcrumb Semântica */}
      <nav aria-label="Navegação estrutural" className={styles.breadcrumb}>
        <ol>
          <li>
            <Link to="/">Início</Link>
          </li>
          <li>
            <Link to="/categorias">{modelProdutos.categoria}</Link>
          </li>
          <li aria-current="page">{modelProdutos.titulo}</li>
        </ol>
      </nav>

      {/* Foto inteira na tela sem cortes ou card pesado atrás */}
      <section className={styles.imagemPreview} aria-label="Visualização do produto">
        {modelProdutos.imagemCor ? (
          <img
            src={modelProdutos.imagemCor}
            alt={modelProdutos.descri}
          />
        ) : (
          <div className={styles.placeholderImagem}>
            <span>Foto em breve</span>
          </div>
        )}
      </section>

      {/* Informações de Compra - Design Clean sem efeito de card */}
      <section className={styles.infoContainer} aria-label="Informações de compra">
        <header className={styles.cabecalhoProduto}>
          <h1>{modelProdutos.titulo}</h1>
          <p className={styles.skuTexto}>SKU: {modelProdutos.sku}</p>
        </header>

        {/* Bloco de Preços e Parcelamento estilo DLK */}
        <section className={styles.precoSecao} aria-label="Preço e condições de pagamento">
          <div className={styles.precosLinha}>
            {modelProdutos.precoAntigo && (
              <span className={styles.precoDe}>{modelProdutos.precoAntigo}</span>
            )}
            <h2>{modelProdutos.precoAtual}</h2>
            {modelProdutos.descontoPix && (
              <span className={styles.tagPix}>{modelProdutos.descontoPix}</span>
            )}
          </div>
          <p className={styles.parcelamento}>{modelProdutos.parcelamento}</p>
        </section>

        {/* Seleção de Cores se houver mais de uma */}
        {modelProdutos.cores.length > 0 && (
          <section className={styles.opcoesSecao} aria-label="Seleção de cor">
            <p className={styles.labelSecao}>
              Escolha uma Cor:
              <span>{corAtiva}</span>
            </p>
            <div className={styles.listaCores} role="group" aria-label="Cores disponíveis">
              {modelProdutos.cores.map((cor) => (
                <button
                  key={cor}
                  type="button"
                  className={`${styles.corBtn} ${corAtiva === cor ? styles.ativo : ''}`}
                  onClick={() => setCorAtiva(cor)}
                  aria-pressed={corAtiva === cor}
                >
                  {cor}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Seleção de Tamanhos estilo DLK */}
        <section className={styles.opcoesSecao} aria-label="Seleção de tamanho">
          <p className={styles.labelSecao}>
            Escolha um Tamanho
            <span>{tamanhoSelecionado ? `Selecionado: ${tamanhoSelecionado}` : 'Selecione uma opção'}</span>
          </p>
          <div
            className={styles.listaTamanhos}
            role="group"
            aria-label="Tamanhos disponíveis"
          >
            {modelProdutos.tamanhos.map((tamanho) => (
              <button
                key={tamanho}
                type="button"
                className={`${styles.tamanhoBtn} ${
                  tamanhoSelecionado === tamanho ? styles.ativo : ''
                }`}
                onClick={() => {
                  setTamanhoSelecionado(tamanho);
                  setAvisoTamanho(false);
                }}
                aria-pressed={tamanhoSelecionado === tamanho}
                aria-label={`Tamanho ${tamanho}`}
              >
                {tamanho}
              </button>
            ))}
          </div>
        </section>

        {/* Destaques Técnicos do Produto (Inspirado no design da DLK) */}
        <section className={styles.especificacoesGrid} aria-label="Especificações técnicas">
          <div className={styles.especificacaoItem}>
            <FaWind aria-hidden="true" />
            <span>Alta respirabilidade</span>
          </div>
          <div className={styles.especificacaoItem}>
            <FaShieldHalved aria-hidden="true" />
            <span>Proteção UV 50+</span>
          </div>
          <div className={styles.especificacaoItem}>
            <FaLayerGroup aria-hidden="true" />
            <span>Compressão {modelProdutos.compressao || 'Média'}</span>
          </div>
          <div className={styles.especificacaoItem}>
            <FaCheck aria-hidden="true" />
            <span>Zero transparência</span>
          </div>
        </section>

        {/* Ação de Compra e Favoritar */}
        <section className={styles.acaoSecao} aria-label="Finalizar compra">
          {avisoTamanho && (
            <p className={styles.alertaTamanho} role="alert">
              Por favor, selecione um tamanho antes de continuar!
            </p>
          )}

          <div className={styles.botoesGrupo}>
            <button
              type="button"
              className={`${styles.botaoFavorito} ${
                favoritado ? styles.favoritoAtivo : ''
              }`}
              onClick={handleFavoritar}
              title={favoritado ? 'Remover dos favoritos' : 'Favoritar produto'}
              aria-label={
                favoritado
                  ? `Remover ${modelProdutos.titulo} dos favoritos`
                  : `Adicionar ${modelProdutos.titulo} aos favoritos`
              }
            >
              {favoritado ? (
                <FaHeart aria-hidden="true" style={{ color: '#ef4444' }} />
              ) : (
                <FaRegHeart aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className={styles.botaoSacola}
              onClick={handleAdicionarAoCarrinho}
              aria-label={`Adicionar ${modelProdutos.titulo} ao carrinho`}
            >
              <FaBagShopping aria-hidden="true" />
              <span>Adicionar ao carrinho</span>
            </button>
          </div>
        </section>

        {/* Benefícios da Loja */}
        <footer className={styles.beneficiosLoja}>
          <div className={styles.beneficioItem}>
            <FaTruckFast aria-hidden="true" />
            <span><strong>Frete Grátis</strong> para todo o Brasil em compras acima de R$ 150</span>
          </div>
          <div className={styles.beneficioItem}>
            <FaArrowRotateLeft aria-hidden="true" />
            <span><strong>Primeira troca grátis</strong> em até 7 dias após o recebimento</span>
          </div>
          <div className={styles.beneficioItem}>
            <FaCreditCard aria-hidden="true" />
            <span><strong>1x a 3x sem juros</strong>; de 4x a 12x com acréscimo simulado</span>
          </div>
        </footer>
      </section>
    </main>
  );
}
