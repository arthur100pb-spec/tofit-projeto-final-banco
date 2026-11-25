import { createContext, useContext, useEffect, useState } from 'react';
import { produtosCatalogo as fallbackCatalogo, ProdutoItem } from '../data/produtosData';
import { apiRequest } from '../services/api';

type ApiProduct = {
  id: string;
  sku: string;
  title: string;
  description: string;
  category_slug: string;
  line: 'slim' | 'plus';
  price_cents: number;
  old_price_cents: number | null;
  image_url: string;
  variants: Array<{ size: string; color: string; stock: number }>;
};

type CatalogContextValue = { produtos: ProdutoItem[]; refresh: () => Promise<void> };
const CatalogContext = createContext<CatalogContextValue | null>(null);

const moeda = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const sizeOrder = ['PP', 'P', 'M', 'G', 'GG', 'XGG', 'ÚNICO'];
const sortSizes = (a: string, b: string) => {
  const aIndex = sizeOrder.indexOf(a.toUpperCase());
  const bIndex = sizeOrder.indexOf(b.toUpperCase());
  return (aIndex < 0 ? sizeOrder.length : aIndex) - (bIndex < 0 ? sizeOrder.length : bIndex)
    || a.localeCompare(b, 'pt-BR');
};

function mapProduct(product: ApiProduct): ProdutoItem {
  const variants = product.variants.filter((variant) => variant.stock > 0);
  const precoNum = product.price_cents / 100;
  const parcelas = Math.min(6, Math.max(1, Math.ceil(precoNum / 60)));
  return {
    id: product.id,
    sku: product.sku,
    titulo: product.title,
    descri: product.description,
    categoria: product.category_slug.replace(/-/g, ' '),
    categoriaSlug: product.category_slug,
    linha: product.line,
    preco: moeda(product.price_cents),
    precoAntigo: product.old_price_cents ? moeda(product.old_price_cents) : undefined,
    precoNum,
    parcelamento: `${parcelas}x de ${moeda(Math.round(product.price_cents / parcelas))} sem juros`,
    descontoPix: '-10% OFF PIX',
    imagem: product.image_url,
    cores: [...new Set(variants.map((variant) => variant.color))],
    tamanhos: [...new Set(variants.map((variant) => variant.size))].sort(sortSizes),
    compressao: 'Média',
    emEstoque: variants.length > 0,
  };
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [produtos, setProdutos] = useState<ProdutoItem[]>(fallbackCatalogo);

  const refresh = async () => {
    try {
      const response = await apiRequest<{ products: ApiProduct[] }>('/api/products');
      setProdutos(response.products.map(mapProduct));
    } catch {
      setProdutos(fallbackCatalogo);
    }
  };

  useEffect(() => { void refresh(); }, []);

  return <CatalogContext.Provider value={{ produtos, refresh }}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog deve ser usado dentro de CatalogProvider');
  return context;
}
