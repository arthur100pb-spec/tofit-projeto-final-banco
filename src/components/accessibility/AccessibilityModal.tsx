import React, { useEffect, useRef } from 'react';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { FaUniversalAccess, FaXmark, FaVolumeHigh, FaKeyboard, FaCircleInfo } from 'react-icons/fa6';
import styles from './accessibilityModal.module.scss';

export const AccessibilityModal: React.FC = () => {
  const { isHelpModalOpen, closeHelpModal, speakText } = useVoiceReader();
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isHelpModalOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isHelpModalOpen]);

  if (!isHelpModalOpen) return null;

  return (
    <div
      className={styles.overlay}
      onClick={closeHelpModal}
      role="presentation"
    >
      <div
        className={styles.modal}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-acessibilidade-titulo"
        aria-describedby="modal-acessibilidade-descricao"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <FaUniversalAccess className={styles.iconHeader} aria-hidden="true" />
            <h2 id="modal-acessibilidade-titulo">Recursos de Acessibilidade para Não Videntes</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeBtn}
            onClick={closeHelpModal}
            aria-label="Fechar Guia de Acessibilidade (Tecla Escape)"
          >
            <FaXmark aria-hidden="true" />
          </button>
        </header>

        <div className={styles.body} id="modal-acessibilidade-descricao">
          <p className={styles.intro}>
            Bem-vindo à <strong>Tô fiT</strong>! Desenvolvemos esta plataforma com foco total em inclusão e autonomia para pessoas cegas, com baixa visão ou usuárias de tecnologia assistiva.
          </p>

          <section className={styles.section} aria-labelledby="secao-leitor-voz">
            <h3 id="secao-leitor-voz">
              <FaVolumeHigh aria-hidden="true" /> Leitor de Voz Nativo Integrado
            </h3>
            <p>
              Você não precisa obrigatoriamente de um leitor de tela externo para ouvir este site. Nosso sintetizador de voz inteligente em português lê o conteúdo para você em tempo real:
            </p>
            <ul>
              <li>
                <strong>Ouvir a página inteira:</strong> Lê os títulos, novidades, produtos e seções do início ao fim.
              </li>
              <li>
                <strong>Modo Ler ao Focar/Apontar:</strong> Ao navegar com o teclado (TAB) ou passar o mouse, o site lê imediatamente o elemento selecionado em voz alta.
              </li>
              <li>
                <strong>Controle de velocidade:</strong> Ajuste a velocidade da fala entre 0.8x (lenta), 1.0x (normal), 1.25x (rápida) e 1.5x (muito rápida).
              </li>
            </ul>
          </section>

          <section className={styles.section} aria-labelledby="secao-atalhos">
            <h3 id="secao-atalhos">
              <FaKeyboard aria-hidden="true" /> Teclas de Atalho Rápidas
            </h3>
            <div className={styles.tableWrapper}>
              <table className={styles.shortcutsTable}>
                <thead>
                  <tr>
                    <th scope="col">Atalho</th>
                    <th scope="col">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><kbd>Alt</kbd> + <kbd>L</kbd></td>
                    <td>Iniciar ou Parar Leitor de Voz da Página</td>
                  </tr>
                  <tr>
                    <td><kbd>Alt</kbd> + <kbd>P</kbd></td>
                    <td>Pausar ou Continuar Leitura</td>
                  </tr>
                  <tr>
                    <td><kbd>Alt</kbd> + <kbd>M</kbd></td>
                    <td>Ativar/Desativar Leitura ao focar ou apontar elementos</td>
                  </tr>
                  <tr>
                    <td><kbd>Alt</kbd> + <kbd>A</kbd></td>
                    <td>Abrir/Fechar este Guia de Acessibilidade</td>
                  </tr>
                  <tr>
                    <td><kbd>Esc</kbd></td>
                    <td>Parar áudio imediatamente ou fechar janelas</td>
                  </tr>
                  <tr>
                    <td><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd></td>
                    <td>Navegar para o próximo ou elemento anterior</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="secao-leitores-tela">
            <h3 id="secao-leitores-tela">
              <FaCircleInfo aria-hidden="true" /> Compatibilidade com Leitores de Tela (NVDA, JAWS, TalkBack, VoiceOver)
            </h3>
            <p>
              Caso prefira utilizar seu próprio software assistivo:
            </p>
            <ul>
              <li>
                <strong>Descrições de imagem (ALTs revisados):</strong> Todas as fotos de produtos, coleções, banners e fotos da equipe possuem descrições ricas, anatômicas e detalhadas de tecidos, cores e cortes.
              </li>
              <li>
                <strong>Links de salto (Skip Links):</strong> Logo no primeiro Tab da página, você pode pular diretamente para o conteúdo principal, para o menu ou para o leitor de voz.
              </li>
              <li>
                <strong>Marcos Semânticos (ARIA Landmarks):</strong> Cabeçalho (banner), navegação principal, área de conteúdo principal e formulários devidamente etiquetados.
              </li>
              <li>
                <strong>Anunciador de Rotas:</strong> A cada troca de página, seu leitor é notificado do novo título e conteúdo carregado.
              </li>
            </ul>
          </section>
        </div>

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={() => {
              speakText('Guia de Acessibilidade da Tô fiT. Este site possui leitor de voz nativo, atalhos de teclado como Alt mais L para ouvir a página, e todas as imagens com descrições detalhadas.');
            }}
          >
            <FaVolumeHigh aria-hidden="true" /> Ouvir Resumo do Guia
          </button>
          <button
            type="button"
            className={styles.secondaryBtn}
            onClick={closeHelpModal}
          >
            Entendido, fechar (Esc)
          </button>
        </footer>
      </div>
    </div>
  );
};
