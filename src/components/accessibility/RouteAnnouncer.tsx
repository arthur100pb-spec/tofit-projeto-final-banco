import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useVoiceReader } from '../../context/VoiceReaderContext';

const routeTitles: Record<string, string> = {
  '/': 'Página Inicial - Tô fiT Moda Fitness',
  '/login': 'Entrar ou Cadastrar - Tô fiT Moda Fitness',
  '/Trocas': 'Política de Trocas e Devoluções - Tô fiT Moda Fitness',
  '/Sobre': 'Sobre Nós - Quem Somos - Tô fiT Moda Fitness',
  '/categorias': 'Catálogo de Produtos - Tô fiT Moda Fitness',
  '/checkout': 'Pagamento e Entrega - Tô fiT Moda Fitness',
  '/admin': 'Painel Administrativo - Tô fiT Moda Fitness',
};

export const RouteAnnouncer: React.FC = () => {
  const location = useLocation();
  const [announcement, setAnnouncement] = useState('');
  const { isAccessibilityOpen, speakPage } = useVoiceReader();

  useEffect(() => {
    let pageTitle = routeTitles[location.pathname];

    if (!pageTitle) {
      if (location.pathname.startsWith('/produto/')) {
        pageTitle = 'Detalhes do Produto - Tô fiT Moda Fitness';
      } else if (location.pathname.startsWith('/categorias/')) {
        pageTitle = 'Catálogo de Categorias - Tô fiT Moda Fitness';
      } else {
        pageTitle = 'Tô fiT Moda Fitness';
      }
    }

    document.title = pageTitle;

    // Anuncia a página carregada para leitores de tela
    const message = `Página carregada: ${pageTitle.replace(' - Tô fiT Moda Fitness', '')}.`;
    setAnnouncement(message);

    // Aguarda a nova rota renderizar e inicia a leitura completa da página.
    const autoReadTimer = isAccessibilityOpen
      ? window.setTimeout(() => speakPage(), 300)
      : undefined;

    // Limpa após 1 segundo para estar pronto para a próxima navegação
    const timer = setTimeout(() => {
      setAnnouncement('');
    }, 1000);

    return () => {
      clearTimeout(timer);
      if (autoReadTimer) clearTimeout(autoReadTimer);
    };
  }, [location.pathname, isAccessibilityOpen, speakPage]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      id="route-announcer"
    >
      {announcement}
    </div>
  );
};
