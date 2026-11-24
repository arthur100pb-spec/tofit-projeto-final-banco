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
  id?: string;
  nome: string;
  email: string;
  cpf?: string;
  role?: 'customer' | 'admin';
}

export interface SimulatedPayment {
  id: string;
  status: 'pending' | 'paid' | 'cancelled';
  amount_cents: number;
  barcode: string;
  digitable_line: string;
  due_at: string;
}

export interface CheckoutResponse {
  order: { id: string; status: string; totalCents: number };
  payment: SimulatedPayment;
  academicNotice: string;
}
