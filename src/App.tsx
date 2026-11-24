import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/header/Header';
import { Home } from './pages/Home/Home';
import Login from './pages/Login/Login';
import Trocas from './pages/Trocas/Trocas';
import Sobre from './pages/Sobre/Sobre';
import { Categorias } from './pages/Categorias/Categoria';
import { Produtos } from './pages/Produtos/produtos';
import { Footer } from './components/footer/Footer';
import { VoiceReaderProvider } from './context/VoiceReaderContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { SkipLinks } from './components/accessibility/SkipLinks';
import { RouteAnnouncer } from './components/accessibility/RouteAnnouncer';
import { VoiceReaderWidget } from './components/voiceReader/VoiceReaderWidget';
import { AccessibilityModal } from './components/accessibility/AccessibilityModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { FavoritesDrawer } from './components/favorites/FavoritesDrawer';
import { CatalogProvider } from './context/CatalogContext';
import Admin from './pages/Admin/Admin';
import Checkout from './pages/Checkout/Checkout';

export function App() {
  return (
    <VoiceReaderProvider>
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
          <FavoritesProvider>
            <BrowserRouter>
              {/* Links de salto para navegação rápida por teclado e leitores de tela */}
              <SkipLinks />

              {/* Anunciador dinâmico de troca de rotas para tecnologia assistiva */}
              <RouteAnnouncer />

              {/* Cabeçalho principal */}
              <Header />

              {/* Rotas das páginas */}
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/Trocas" element={<Trocas />} />
                <Route path="/Sobre" element={<Sobre />} />
                <Route path="/produto/:id" element={<Produtos />} />
                <Route path="/categorias" element={<Categorias />} />
                <Route path="/categorias/:categoria" element={<Categorias />} />
                <Route path="/categorias/:linha/:categoria" element={<Categorias />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/checkout" element={<Checkout />} />
              </Routes>
              <Footer />

              {/* Menus Suspensos / Gavetas Globais */}
              <CartDrawer />
              <FavoritesDrawer />

              {/* Ferramentas de Acessibilidade */}
              <VoiceReaderWidget />
              <AccessibilityModal />
            </BrowserRouter>
          </FavoritesProvider>
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </VoiceReaderProvider>
  );
}
