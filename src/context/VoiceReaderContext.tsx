import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { speechService } from '../services/speechSynthesisService';

interface VoiceReaderContextType {
  isSupported: boolean;
  isAccessibilityOpen: boolean;
  isReading: boolean;
  isPaused: boolean;
  rate: number;
  currentText: string;
  hoverMode: boolean;
  isHelpModalOpen: boolean;
  toggleAccessibility: () => void;
  closeAccessibility: () => void;
  speakText: (text: string) => void;
  speakPage: () => void;
  pauseSpeech: () => void;
  resumeSpeech: () => void;
  stopSpeech: () => void;
  setSpeechRate: (rate: number) => void;
  toggleHoverMode: () => void;
  openHelpModal: () => void;
  closeHelpModal: () => void;
}

const VoiceReaderContext = createContext<VoiceReaderContextType | undefined>(undefined);

export const VoiceReaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSupported, setIsSupported] = useState(true);
  const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [currentText, setCurrentText] = useState('');
  const [hoverMode, setHoverMode] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  const hoverTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setIsSupported(speechService.isSupported());
  }, []);

  const stopSpeech = useCallback(() => {
    speechService.stop();
    setIsReading(false);
    setIsPaused(false);
    setCurrentText('');
  }, []);

  const pauseSpeech = useCallback(() => {
    speechService.pause();
    setIsPaused(true);
  }, []);

  const resumeSpeech = useCallback(() => {
    speechService.resume();
    setIsPaused(false);
  }, []);

  const setSpeechRate = useCallback((newRate: number) => {
    setRate(newRate);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      setIsReading(true);
      setIsPaused(false);
      setCurrentText(text);

      speechService.speak(text, {
        rate,
        onStart: () => {
          setIsReading(true);
          setIsPaused(false);
        },
        onEnd: () => {
          setIsReading(false);
          setIsPaused(false);
          setCurrentText('');
        },
        onBoundary: (_index, chunk) => {
          setCurrentText(chunk);
        },
        onError: () => {
          setIsReading(false);
          setIsPaused(false);
          setCurrentText('');
        },
      });
    },
    [rate]
  );

  const speakPage = useCallback(() => {
    if (isReading) {
      stopSpeech();
      return;
    }

    const mainEl = document.getElementById('main-content') || document.querySelector('main');
    if (!mainEl) {
      speakText('Conteúdo principal não encontrado nesta página.');
      return;
    }

    const clone = mainEl.cloneNode(true) as HTMLElement;
    const toRemove = clone.querySelectorAll('script, style, noscript, [aria-hidden="true"], .sr-only');
    toRemove.forEach((el) => el.remove());

    const pageTitle = document.title || 'Tô fiT';
    let fullText = `Você está na página: ${pageTitle}. `;

    const textNodes: string[] = [];
    const elements = clone.querySelectorAll('h1, h2, h3, p, summary, .card, article');

    if (elements.length > 0) {
      elements.forEach((el) => {
        const text = el.textContent?.trim();
        if (text && !textNodes.includes(text)) {
          textNodes.push(text);
        }
      });
      fullText += textNodes.join('. ');
    } else {
      fullText += clone.innerText || clone.textContent || '';
    }

    fullText = fullText.replace(/\s+/g, ' ').trim();
    speakText(fullText);
  }, [isReading, speakText, stopSpeech]);

  const toggleAccessibility = useCallback(() => {
    setIsAccessibilityOpen((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeech();
        setHoverMode(false);
      } else {
        speakText('Menu de acessibilidade ativado. Utilize os controles para ouvir o conteúdo ou ajustar o leitor.');
      }
      return next;
    });
  }, [speakText, stopSpeech]);

  const closeAccessibility = useCallback(() => {
    setIsAccessibilityOpen(false);
    stopSpeech();
    setHoverMode(false);
  }, [stopSpeech]);

  const toggleHoverMode = useCallback(() => {
    setHoverMode((prev) => {
      const next = !prev;
      if (next) {
        speakText('Modo de leitura ao focar ou apontar ativado. Navegue com a tecla TAB ou com o mouse.');
      } else {
        speechService.stop();
        speakText('Modo de leitura ao focar desativado.');
      }
      return next;
    });
  }, [speakText]);

  const openHelpModal = useCallback(() => {
    setIsHelpModalOpen(true);
    speakText('Guia de Acessibilidade aberto. Pressione Escape para fechar.');
  }, [speakText]);

  const closeHelpModal = useCallback(() => {
    setIsHelpModalOpen(false);
    stopSpeech();
  }, [stopSpeech]);

  // Modo Hover / Foco: Lê elementos quando focados ou apontados (apenas se acessibilidade estiver ativa)
  useEffect(() => {
    if (!isAccessibilityOpen || !hoverMode) return;

    const handleFocusOrHover = (e: Event) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      if (target.closest('[data-voice-reader-widget]')) return;

      if (hoverTimeoutRef.current) {
        window.clearTimeout(hoverTimeoutRef.current);
      }

      hoverTimeoutRef.current = window.setTimeout(() => {
        let textToRead = '';

        const ariaLabel = target.getAttribute('aria-label');
        const alt = target.getAttribute('alt');
        const title = target.getAttribute('title');

        if (ariaLabel) {
          textToRead = ariaLabel;
        } else if (alt) {
          textToRead = `Imagem: ${alt}`;
        } else if (target.tagName.toLowerCase() === 'input') {
          const input = target as HTMLInputElement;
          const label = document.querySelector(`label[for="${input.id}"]`);
          const placeholder = input.placeholder;
          textToRead = `Campo de texto: ${label?.textContent || placeholder || input.name || ''}`;
        } else if (['A', 'BUTTON'].includes(target.tagName)) {
          textToRead = `${target.tagName === 'A' ? 'Link' : 'Botão'}: ${target.textContent?.trim() || title || ''}`;
        } else if (['H1', 'H2', 'H3', 'H4', 'P', 'SPAN', 'STRONG', 'DETAILS', 'SUMMARY'].includes(target.tagName)) {
          textToRead = target.textContent?.trim() || '';
        }

        if (textToRead && textToRead.length > 1) {
          speechService.stop();
          speechService.speak(textToRead, { rate });
        }
      }, 150);
    };

    document.addEventListener('focusin', handleFocusOrHover);
    document.addEventListener('mouseover', handleFocusOrHover);

    return () => {
      document.removeEventListener('focusin', handleFocusOrHover);
      document.removeEventListener('mouseover', handleFocusOrHover);
      if (hoverTimeoutRef.current) {
        window.clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, [isAccessibilityOpen, hoverMode, rate]);

  // Atalhos de teclado globais
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea';

      if (e.key === 'Escape') {
        if (isHelpModalOpen) {
          closeHelpModal();
        } else if (isAccessibilityOpen) {
          closeAccessibility();
        } else {
          stopSpeech();
        }
        return;
      }

      if (isInput) return;

      // Alt + A: Abrir/Fechar painel de acessibilidade
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        toggleAccessibility();
      }

      // Atalhos de fala só funcionam se a acessibilidade estiver aberta
      if (isAccessibilityOpen) {
        if (e.altKey && (e.key === 'l' || e.key === 'L')) {
          e.preventDefault();
          speakPage();
        }

        if (e.altKey && (e.key === 'p' || e.key === 'P')) {
          e.preventDefault();
          if (isPaused) {
            resumeSpeech();
          } else if (isReading) {
            pauseSpeech();
          }
        }

        if (e.altKey && (e.key === 'm' || e.key === 'M')) {
          e.preventDefault();
          toggleHoverMode();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isAccessibilityOpen,
    isReading,
    isPaused,
    isHelpModalOpen,
    toggleAccessibility,
    closeAccessibility,
    speakPage,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    toggleHoverMode,
    openHelpModal,
    closeHelpModal,
  ]);

  return (
    <VoiceReaderContext.Provider
      value={{
        isSupported,
        isAccessibilityOpen,
        isReading,
        isPaused,
        rate,
        currentText,
        hoverMode,
        isHelpModalOpen,
        toggleAccessibility,
        closeAccessibility,
        speakText,
        speakPage,
        pauseSpeech,
        resumeSpeech,
        stopSpeech,
        setSpeechRate,
        toggleHoverMode,
        openHelpModal,
        closeHelpModal,
      }}
    >
      {children}
    </VoiceReaderContext.Provider>
  );
};

export const useVoiceReader = (): VoiceReaderContextType => {
  const context = useContext(VoiceReaderContext);
  if (!context) {
    throw new Error('useVoiceReader deve ser usado dentro de um VoiceReaderProvider');
  }
  return context;
};
