export interface Product {
  id: string;
  titulo: string;
  categoria: string;
  imagem: string;
  alt?: string;
  preco: string;
  precoAntigo?: string;
  precoNum: number;
  tamanhos?: string[];
  cores?: string[];
  descri?: string;
  sku?: string;
  parcelamento?: string;
}

export interface CartItem {
  id: string;
  titulo: string;
  preco: string;
  precoNum: number;
  imagem: string;
  tamanho: string;
  quantidade: number;
}

export interface FavoriteItem {
  id: string;
  titulo: string;
  preco: string;
  precoNum: number;
  imagem: string;
  categoria?: string;
}

export interface User {
  nome: string;
  email: string;
  cpf?: string;
}
