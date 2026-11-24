import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import styles from './categorias.module.scss';
import {
  ProdutoItem,
  normalizarSlug,
  normalizarLinha,
} from '../../data/produtosData';
import { useCatalog } from '../../context/CatalogContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import {
  FaHeart,
  FaRegHeart,
  FaBagShopping,
  FaFilter,
  FaXmark,
  FaRotateLeft,
  FaTableCells,
  FaTableCellsLarge,
} from 'react-icons/fa6';

export function Categorias() {
  const { linha, categoria } = useParams<{ linha?: string; categoria?: string }>();
  const { produtos: produtosCatalogo } = useCatalog();

  // Contextos globais da Tô fiT
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isAccessibilityOpen, speakText } = useVoiceReader();

  // Estados de filtros
  const [linhaAtiva, setLinhaAtiva] = useState<'todas' | 'slim' | 'plus'>('todas');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('todas');
  const [tamanhoAtivo, setTamanhoAtivo] = useState<string | null>(null);
  const [compressaoAtiva, setCompressaoAtiva] = useState<string | null>(null);
  const [corAtiva, setCorAtiva] = useState<string | null>(null);
  const [faixaPreco, setFaixaPreco] = useState<'todas' | 'ate80' | '80a150' | 'acima150'>('todas');
  const [ordenacao, setOrdenacao] = useState<'relevancia' | 'menor' | 'maior' | 'nome'>('relevancia');

  // Controle de layout (3 ou 4 colunas no desktop estilo DLK)
  const [colunas, setColunas] = useState<3 | 4>(3);
  const [painelMobileAberto, setPainelMobileAberto] = useState(false);

  // Sincroniza com parâmetros de URL ao navegar pelo header ou links
  useEffect(() => {
    if (linha) {
      setLinhaAtiva(normalizarLinha(linha));
    } else {
      setLinhaAtiva('todas');
    }

    if (categoria) {
      setCategoriaAtiva(normalizarSlug(categoria));
    } else {
      setCategoriaAtiva('todas');
    }

    // Reseta filtros secundários ao trocar de categoria principal pela rota
    setTamanhoAtivo(null);
    setCompressaoAtiva(null);
    setCorAtiva(null);
    setFaixaPreco('todas');
  }, [linha, categoria]);

  // Lista dinâmica de categorias para o filtro lateral
  const listaCategoriasDisponiveis = useMemo(() => {
    const mapa = new Map<string, { nome: string; slug: string }>();
    produtosCatalogo.forEach((p) => {
      if (!mapa.has(p.categoriaSlug)) {
        mapa.set(p.categoriaSlug, { nome: p.categoria, slug: p.categoriaSlug });
      }
    });
    return Array.from(mapa.values());
  }, [produtosCatalogo]);

  // Lista de cores disponíveis
  const listaCores = useMemo(() => {
    const coresSet = new Set<string>();
    produtosCatalogo.forEach((p) => p.cores.forEach((c) => coresSet.add(c)));
    return Array.from(coresSet);
  }, [produtosCatalogo]);

  // Lista de tamanhos baseada na linha (Tamanho Único no Plus)
  const listaTamanhos = useMemo(() => {
    if (linhaAtiva === 'plus') return ['Único'];
    if (linhaAtiva === 'slim') return ['P', 'M', 'G', 'GG'];
    return ['P', 'M', 'G', 'GG', 'Único'];
  }, [linhaAtiva]);

  // Filtragem e ordenação dos produtos
  const produtosFiltrados = useMemo(() => {
    const resultado = produtosCatalogo.filter((p) => {
      // Filtro Linha
      if (linhaAtiva !== 'todas' && p.linha !== linhaAtiva) return false;

      // Filtro Categoria
      if (categoriaAtiva !== 'todas') {
        const catNorm = normalizarSlug(categoriaAtiva);
        const pCatNorm = normalizarSlug(p.categoriaSlug);
        // Permite match parcial ex: "legging" e "calca-legging", "short" e "shorts"
        const coincide =
          pCatNorm === catNorm ||
          pCatNorm.includes(catNorm) ||
          catNorm.includes(pCatNorm);
        if (!coincide) return false;
      }

      // Filtro Tamanho
      if (tamanhoAtivo && !p.tamanhos.includes(tamanhoAtivo)) return false;

      // Filtro Compressão
      if (compressaoAtiva && p.compressao !== compressaoAtiva) return false;

      // Filtro Cor
      if (corAtiva && !p.cores.includes(corAtiva)) return false;

      // Filtro Faixa de Preço
      if (faixaPreco === 'ate80' && p.precoNum > 80) return false;
      if (faixaPreco === '80a150' && (p.precoNum < 80 || p.precoNum > 150)) return false;
      if (faixaPreco === 'acima150' && p.precoNum <= 150) return false;

      return true;
    });

    // Ordenação
    if (ordenacao === 'menor') {
      resultado.sort((a, b) => a.precoNum - b.precoNum);
    } else if (ordenacao === 'maior') {
      resultado.sort((a, b) => b.precoNum - a.precoNum);
    } else if (ordenacao === 'nome') {
      resultado.sort((a, b) => a.titulo.localeCompare(b.titulo));
    }

    return resultado;
  }, [produtosCatalogo, linhaAtiva, categoriaAtiva, tamanhoAtivo, compressaoAtiva, corAtiva, faixaPreco, ordenacao]);

  // Limpar todos os filtros
  const limparFiltros = () => {
    setLinhaAtiva('todas');
    setCategoriaAtiva('todas');
    setTamanhoAtivo(null);
    setCompressaoAtiva(null);
    setCorAtiva(null);
    setFaixaPreco('todas');
    setOrdenacao('relevancia');

    if (isAccessibilityOpen) {
      speakText('Todos os filtros foram limpos.');
    }
  };

  const temFiltroAtivo =
    linhaAtiva !== 'todas' ||
    categoriaAtiva !== 'todas' ||
    tamanhoAtivo !== null ||
    compressaoAtiva !== null ||
    corAtiva !== null ||
    faixaPreco !== 'todas';

  // Favoritar rápido
  const handleToggleFav = (prod: ProdutoItem) => {
    const isNowFav = toggleFavorite({
      id: prod.id,
      titulo: prod.titulo,
      preco: prod.preco,
      precoNum: prod.precoNum,
      imagem: prod.imagem,
      categoria: prod.categoria,
    });
    if (isAccessibilityOpen) {
      speakText(
        isNowFav
          ? `${prod.titulo} adicionado aos favoritos.`
          : `${prod.titulo} removido dos favoritos.`
      );
    }
  };

  // Adicionar rápido à sacola com tamanho padrão ou selecionado
  const handleQuickAdd = (prod: ProdutoItem, tamanhoEscolhido?: string) => {
    const tam = tamanhoEscolhido || tamanhoAtivo || prod.tamanhos[0];
    addToCart(
      {
        id: prod.id,
        titulo: prod.titulo,
        preco: prod.preco,
        precoNum: prod.precoNum,
        imagem: prod.imagem,
      },
      tam,
      1
    );
    if (isAccessibilityOpen) {
      speakText(`${prod.titulo} tamanho ${tam} adicionado à sacola.`);
    }
  };

  // Nome formatado para o título
  const tituloPagina = useMemo(() => {
    const prefixoLinha =
      linhaAtiva === 'plus'
        ? 'Linha Plus Size'
        : linhaAtiva === 'slim'
        ? 'Linha Slim'
        : 'Todas as Linhas';

    if (categoriaAtiva === 'todas') {
      return `Catálogo Tô fiT • ${prefixoLinha}`;
    }

    const catObj = listaCategoriasDisponiveis.find(
      (c) => normalizarSlug(c.slug) === normalizarSlug(categoriaAtiva)
    );
    const nomeCat = catObj ? catObj.nome : categoriaAtiva.toUpperCase();
    return `${nomeCat} • ${prefixoLinha}`;
  }, [linhaAtiva, categoriaAtiva, listaCategoriasDisponiveis]);

  return (
    <main id="main-content" tabIndex={-1} className={styles.paginaCategorias}>
      {/* Navegação Breadcrumb Semântica */}
      <nav aria-label="Navegação estrutural" className={styles.breadcrumb}>
        <ol>
          <li>
            <Link to="/">Início</Link>
          </li>
          <li>
            <button
              type="button"
              className={styles.linkResetBreadcrumb}
              onClick={() => {
                setLinhaAtiva('todas');
                setCategoriaAtiva('todas');
              }}
            >
              Categorias
            </button>
          </li>
          {linhaAtiva !== 'todas' && (
            <li>
              <span>{linhaAtiva === 'plus' ? 'Plus Size' : 'Slim'}</span>
            </li>
          )}
          {categoriaAtiva !== 'todas' && (
            <li aria-current="page">
              <span>{categoriaAtiva}</span>
            </li>
          )}
        </ol>
      </nav>

      {/* Botão de abrir filtros em telas menores */}
      <button
        type="button"
        className={styles.btnFiltroMobile}
        onClick={() => setPainelMobileAberto((prev) => !prev)}
        aria-expanded={painelMobileAberto}
        aria-controls="painel-filtros"
      >
        <FaFilter aria-hidden="true" />
        <span>Filtros {temFiltroAtivo ? '(Ativos)' : ''}</span>
      </button>

      {/* Estrutura Principal: Sidebar de Filtros + Grid de Produtos */}
      <section className={styles.corpoLayout}>
        {/* SIDEBAR DE FILTROS ESTILO DLK */}
        <aside
          id="painel-filtros"
          className={`${styles.sidebarFiltros} ${
            painelMobileAberto ? styles.sidebarAbertaMobile : ''
          }`}
          aria-label="Filtros de produtos"
        >
          <header className={styles.cabecalhoFiltros}>
            <h2>Filtros</h2>
            {temFiltroAtivo && (
              <button
                type="button"
                className={styles.btnLimparFiltros}
                onClick={limparFiltros}
                title="Limpar todos os filtros"
              >
                <FaRotateLeft aria-hidden="true" />
                <span>Limpar</span>
              </button>
            )}
            <button
              type="button"
              className={styles.btnFecharMobile}
              onClick={() => setPainelMobileAberto(false)}
              aria-label="Fechar painel de filtros"
            >
              <FaXmark aria-hidden="true" />
            </button>
          </header>

          {/* Grupo 1: Coleção / Linha */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Linha</legend>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="linha"
                checked={linhaAtiva === 'todas'}
                onChange={() => setLinhaAtiva('todas')}
              />
              <span>Todas as Linhas</span>
            </label>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="linha"
                checked={linhaAtiva === 'slim'}
                onChange={() => setLinhaAtiva('slim')}
              />
              <span>Linha Slim</span>
            </label>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="linha"
                checked={linhaAtiva === 'plus'}
                onChange={() => setLinhaAtiva('plus')}
              />
              <span>Linha Plus Size</span>
            </label>
          </fieldset>

          {/* Grupo 2: Categorias */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Categoria</legend>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="categoria"
                checked={categoriaAtiva === 'todas'}
                onChange={() => setCategoriaAtiva('todas')}
              />
              <span>Todas as Categorias</span>
            </label>
            {listaCategoriasDisponiveis.map((cat) => (
              <label key={cat.slug} className={styles.opcaoRadio}>
                <input
                  type="radio"
                  name="categoria"
                  checked={normalizarSlug(categoriaAtiva) === normalizarSlug(cat.slug)}
                  onChange={() => setCategoriaAtiva(cat.slug)}
                />
                <span>{cat.nome}</span>
              </label>
            ))}
          </fieldset>

          {/* Grupo 3: Tamanho (Pills como na DLK) */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Tamanho</legend>
            <div className={styles.pillsTamanho}>
              {listaTamanhos.map((tam) => {
                const ativo = tamanhoAtivo === tam;
                return (
                  <button
                    key={tam}
                    type="button"
                    className={`${styles.pillBtn} ${ativo ? styles.pillAtivo : ''}`}
                    onClick={() => setTamanhoAtivo(ativo ? null : tam)}
                    aria-pressed={ativo}
                  >
                    {tam}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Grupo 4: Compressão */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Compressão</legend>
            {['Leve', 'Média', 'Alta'].map((comp) => (
              <label key={comp} className={styles.opcaoRadio}>
                <input
                  type="radio"
                  name="compressao"
                  checked={compressaoAtiva === comp}
                  onChange={() =>
                    setCompressaoAtiva(compressaoAtiva === comp ? null : comp)
                  }
                />
                <span>{comp}</span>
              </label>
            ))}
          </fieldset>

          {/* Grupo 5: Cor */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Cor</legend>
            {listaCores.map((cor) => (
              <label key={cor} className={styles.opcaoRadio}>
                <input
                  type="radio"
                  name="cor"
                  checked={corAtiva === cor}
                  onChange={() => setCorAtiva(corAtiva === cor ? null : cor)}
                />
                <span>{cor}</span>
              </label>
            ))}
          </fieldset>

          {/* Grupo 6: Preço */}
          <fieldset className={styles.grupoFiltro}>
            <legend>Faixa de Preço</legend>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="preco"
                checked={faixaPreco === 'todas'}
                onChange={() => setFaixaPreco('todas')}
              />
              <span>Todos os preços</span>
            </label>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="preco"
                checked={faixaPreco === 'ate80'}
                onChange={() => setFaixaPreco('ate80')}
              />
              <span>Até R$ 80,00</span>
            </label>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="preco"
                checked={faixaPreco === '80a150'}
                onChange={() => setFaixaPreco('80a150')}
              />
              <span>R$ 80,00 a R$ 150,00</span>
            </label>
            <label className={styles.opcaoRadio}>
              <input
                type="radio"
                name="preco"
                checked={faixaPreco === 'acima150'}
                onChange={() => setFaixaPreco('acima150')}
              />
              <span>Acima de R$ 150,00</span>
            </label>
          </fieldset>
        </aside>

        {/* ÁREA DE PRODUTOS */}
        <section className={styles.areaVitrine} aria-label="Vitrine de produtos">
          {/* Barra superior de contagem e ordenação (Estilo DLK) */}
          <header className={styles.barraTopoCatalogo}>
            <div className={styles.tituloContador}>
              <h1>{tituloPagina}</h1>
              <span className={styles.contadorItens}>
                {produtosFiltrados.length} {produtosFiltrados.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            <div className={styles.acoesBarraTopo}>
              {/* Seletor de Ordenação */}
              <div className={styles.seletorOrdenacao}>
                <label htmlFor="select-ordenar" className="sr-only">
                  Classificar produtos
                </label>
                <select
                  id="select-ordenar"
                  value={ordenacao}
                  onChange={(e) => setOrdenacao(e.target.value as typeof ordenacao)}
                >
                  <option value="relevancia">Classificar: Lançamentos</option>
                  <option value="menor">Classificar: Menor Preço</option>
                  <option value="maior">Classificar: Maior Preço</option>
                  <option value="nome">Classificar: Nome A-Z</option>
                </select>
              </div>

              {/* Botões de alternância de grid (3 ou 4 colunas) */}
              <div className={styles.botoesGrid}>
                <button
                  type="button"
                  className={`${styles.btnGrade} ${colunas === 3 ? styles.gradeAtiva : ''}`}
                  onClick={() => setColunas(3)}
                  title="Exibir em 3 colunas"
                  aria-label="Grade com 3 colunas"
                >
                  <FaTableCellsLarge aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${styles.btnGrade} ${colunas === 4 ? styles.gradeAtiva : ''}`}
                  onClick={() => setColunas(4)}
                  title="Exibir em 4 colunas"
                  aria-label="Grade com 4 colunas"
                >
                  <FaTableCells aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          {/* GRID DE CARDS DE PRODUTOS */}
          {produtosFiltrados.length > 0 ? (
            <div
              className={`${styles.gridProdutos} ${
                colunas === 4 ? styles.gridQuatroColunas : styles.gridTresColunas
              }`}
            >
              {produtosFiltrados.map((produto) => {
                const fav = isFavorite(produto.id);

                return (
                  <article
                    key={produto.id}
                    className={styles.cardProduto}
                    aria-labelledby={`titulo-${produto.id}`}
                  >
                    {/* Imagem do Produto e Ações Rápidas */}
                    <div className={styles.fotoContainer}>
                      <Link to={`/produto/${produto.id}`} className={styles.linkFoto}>
                        {produto.imagem ? (
                          <img
                            src={produto.imagem}
                            alt={produto.descri}
                            loading="lazy"
                            className={styles.foto}
                          />
                        ) : (
                          <div className={styles.placeholderFoto}>
                            <span>Foto em breve</span>
                          </div>
                        )}
                      </Link>

                      {/* Botões Flutuantes no Canto Inferior Direito da Foto (Estilo DLK) */}
                      <div className={styles.acoesFlutuantes}>
                        <button
                          type="button"
                          className={styles.btnAcaoCard}
                          onClick={() => handleToggleFav(produto)}
                          title={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                          aria-label={
                            fav
                              ? `Remover ${produto.titulo} dos favoritos`
                              : `Favoritar ${produto.titulo}`
                          }
                        >
                          {fav ? (
                            <FaHeart aria-hidden="true" style={{ color: '#ef4444' }} />
                          ) : (
                            <FaRegHeart aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          className={styles.btnAcaoCard}
                          onClick={() => handleQuickAdd(produto)}
                          title="Adicionar à sacola de compras"
                          aria-label={`Adicionar ${produto.titulo} à sacola`}
                        >
                          <FaBagShopping aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Informações Clean estilo DLK */}
                    <div className={styles.infoProduto}>
                      <span className={styles.skuTexto}>{produto.sku}</span>

                      <h3 id={`titulo-${produto.id}`} className={styles.nomeProduto}>
                        <Link to={`/produto/${produto.id}`}>{produto.titulo}</Link>
                      </h3>

                      {produto.precoAntigo && (
                        <span className={styles.precoDe}>{produto.precoAntigo}</span>
                      )}

                      <div className={styles.blocoPrecos}>
                        <span className={styles.precoPrincipal}>{produto.preco}</span>
                        {produto.descontoPix && (
                          <span className={styles.tagDesconto}>{produto.descontoPix}</span>
                        )}
                      </div>

                      <p className={styles.parcelamento}>{produto.parcelamento}</p>

                      {/* Lista de Tamanhos Disponíveis */}
                      <div
                        className={styles.tamanhosDisponiveis}
                        role="group"
                        aria-label="Tamanhos disponíveis para este produto"
                      >
                        {produto.tamanhos.map((tam) => (
                          <button
                            key={tam}
                            type="button"
                            className={styles.tamCirculo}
                            onClick={() => handleQuickAdd(produto, tam)}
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
          ) : (
            <div className={styles.estadoVazio}>
              <p>Nenhum produto encontrado com os filtros selecionados.</p>
              <button
                type="button"
                className={styles.btnResetVazio}
                onClick={limparFiltros}
              >
                Limpar todos os filtros
              </button>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
