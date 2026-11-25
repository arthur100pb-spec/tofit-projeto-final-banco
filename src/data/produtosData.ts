export interface ProdutoItem {
  id: string;
  sku: string;
  titulo: string;
  descri: string;
  categoria: string;
  categoriaSlug: string;
  linha: 'slim' | 'plus';
  preco: string;
  precoAntigo?: string;
  precoNum: number;
  parcelamento: string;
  descontoPix?: string;
  imagem: string;
  cores: string[];
  tamanhos: string[];
  compressao: 'Leve' | 'Média' | 'Alta';
  emEstoque: boolean;
  novo?: boolean;
}

export interface CategoriaHome {
  id: string;
  nome: string;
  slug: string;
  linhaDefault: 'slim' | 'plus';
  imagem: string;
  alt: string;
}

export const categoriasHomeData: CategoriaHome[] = [
  {
    id: 'cat-leggings',
    nome: 'LEGGINGS',
    slug: 'legging',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612528/c68gasriq56lhlvbnvfp.png',
    alt: 'Categoria Leggings',
  },
  {
    id: 'cat-tops',
    nome: 'TOPS',
    slug: 'top',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612514/qvfvvqqr4wdu1t75tzmi.png',
    alt: 'Categoria Tops',
  },
  {
    id: 'cat-shorts',
    nome: 'SHORTS E BERMUDAS',
    slug: 'short',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612514/kb3wab5lqgdgoyl9ce6k.png',
    alt: 'Categoria Shorts e Bermudas',
  },
  {
    id: 'cat-macaquinhos',
    nome: 'MACACÕES E MACAQUINHOS',
    slug: 'macaquinho',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612514/pxrqhwc19vgu9us6qt7x.png',
    alt: 'Categoria Macacões e Macaquinhos',
  },
  {
    id: 'cat-blusas',
    nome: 'BLUSAS E CAMISETAS',
    slug: 'blusa',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612528/tc8v0obynlgkzc9txtd8.png',
    alt: 'Categoria Blusas e Camisetas',
  },
  {
    id: 'cat-conjuntos',
    nome: 'CONJUNTOS',
    slug: 'conjunto-de-calca',
    linhaDefault: 'slim',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795612514/al8q8pdrtqssfgqesjye.png',
    alt: 'Categoria Conjuntos',
  },
];

// APENAS OS 3 PRODUTOS OFICIAIS DO CLIENTE
export const produtosCatalogo: ProdutoItem[] = [
  // 1. TOP TUBE (Linha Slim)
  {
    id: 'top-tube',
    sku: 'TB5726',
    titulo: 'Top Tube - Coleção MOOD',
    descri: 'Top Tube Fitness com decote Reto - Tô fiT Azul Petróleo',
    categoria: 'Top',
    categoriaSlug: 'top',
    linha: 'slim',
    preco: 'R$ 65,90',
    precoAntigo: 'R$ 79,90',
    precoNum: 65.9,
    descontoPix: '-10% OFF PIX',
    parcelamento: '2x de R$ 32,95 sem juros',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108744/fw2qrcrotjcijkonemun.png',
    cores: ['Azul Petróleo', 'Preto', 'Branco'],
    tamanhos: ['P', 'M', 'G', 'GG'],
    compressao: 'Média',
    emEstoque: true,
    novo: true,
  },

  // 2. MACAQUINHO EVE (Linha Slim)
  {
    id: 'macaquinho-eve',
    sku: 'MC8910',
    titulo: 'Macaquinho EVE',
    descri: 'Macaquinho fitness curto feminino modelo EVE na cor preta com alças anatômicas',
    categoria: 'Macaquinho',
    categoriaSlug: 'macaquinho',
    linha: 'slim',
    preco: 'R$ 169,90',
    precoAntigo: 'R$ 199,90',
    precoNum: 169.9,
    descontoPix: '-10% OFF PIX',
    parcelamento: '3x de R$ 56,63 sem juros',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108940/j1rdcmjyxkvfwhxepjv8.png',
    cores: ['Preto'],
    tamanhos: ['P', 'M', 'G', 'GG'],
    compressao: 'Alta',
    emEstoque: true,
    novo: true,
  },

  // 3. CONJUNTINHO PLUS (Linha Plus Size - Tamanho Único sem variações G1/G2)
  {
    id: 'conjuntinho-plus',
    sku: 'CJ4432',
    titulo: 'Conjuntinho PLUS',
    descri: 'Conjunto fitness feminino Plus Size na cor preta com top e bermuda de cós anatômico',
    categoria: 'Conjunto de blusa',
    categoriaSlug: 'conjunto-de-blusa',
    linha: 'plus',
    preco: 'R$ 175,90',
    precoAntigo: 'R$ 210,00',
    precoNum: 175.9,
    descontoPix: '-10% OFF PIX',
    parcelamento: '3x de R$ 58,63 sem juros',
    imagem: 'https://res.cloudinary.com/cguwf6ce/image/upload/v1795108686/qkeybygqpkltzd921brg.png',
    cores: ['Preto', 'Azul Marinho'],
    tamanhos: ['Único'],
    compressao: 'Alta',
    emEstoque: true,
    novo: true,
  },
];

export function normalizarSlug(texto?: string): string {
  if (!texto) return '';
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

export function normalizarLinha(linha?: string): 'slim' | 'plus' | 'todas' {
  if (!linha) return 'todas';
  const l = normalizarSlug(linha);
  if (l.includes('plus')) return 'plus';
  if (l.includes('slim')) return 'slim';
  return 'todas';
}
