import React from 'react';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import {
  FaPlay,
  FaPause,
  FaStop,
  FaUniversalAccess,
  FaXmark,
  FaHandPointer,
} from 'react-icons/fa6';
import styles from './voiceReaderWidget.module.scss';

export const VoiceReaderWidget: React.FC = () => {
  const {
    isSupported,
    isAccessibilityOpen,
    closeAccessibility,
    isReading,
    isPaused,
    rate,
    currentText,
    hoverMode,
    speakPage,
    pauseSpeech,
    resumeSpeech,
    stopSpeech,
    setSpeechRate,
    toggleHoverMode,
    openHelpModal,
  } = useVoiceReader();

  // Se o usuário não clicou no ícone de acessibilidade, nada é exibido na tela!
  if (!isSupported || !isAccessibilityOpen) {
    return null;
  }

  const rates = [0.8, 1.0, 1.25, 1.5];

  return (
    <aside
      id="leitor-de-voz"
      className={styles.container}
      role="region"
      aria-label="Painel de Acessibilidade e Leitor de Voz"
      data-voice-reader-widget="true"
    >
      <div id="controles-leitor-voz" className={styles.controlsPanel}>
        {/* Cabeçalho do Painel com botão de fechar */}
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleWrapper}>
            <FaUniversalAccess className={styles.iconAccess} aria-hidden="true" />
            <span className={styles.panelTitle}>Acessibilidade & Voz</span>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.helpButton}
              onClick={openHelpModal}
              aria-label="Abrir Guia de Atalhos"
              title="Atalhos do Leitor"
            >
              Atalhos
            </button>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeAccessibility}
              aria-label="Fechar painel de acessibilidade"
              title="Fechar (Esc)"
            >
              <FaXmark aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Botões Principais de Reprodução */}
        <div className={styles.playbackControls}>
          <button
            type="button"
            className={`${styles.actionBtn} ${styles.btnPrimary}`}
            onClick={speakPage}
            aria-label="Ouvir todo o conteúdo da página atual"
          >
            <FaPlay aria-hidden="true" />
            <span>Ouvir Página</span>
          </button>

          {isReading && (
            <button
              type="button"
              className={styles.actionBtn}
              onClick={isPaused ? resumeSpeech : pauseSpeech}
              aria-label={isPaused ? 'Continuar leitura pausada' : 'Pausar leitura de voz'}
            >
              {isPaused ? <FaPlay aria-hidden="true" /> : <FaPause aria-hidden="true" />}
              <span>{isPaused ? 'Continuar' : 'Pausar'}</span>
            </button>
          )}

          <button
            type="button"
            className={`${styles.actionBtn} ${styles.btnDanger}`}
            onClick={stopSpeech}
            disabled={!isReading && !currentText}
            aria-label="Parar leitura de voz"
          >
            <FaStop aria-hidden="true" />
            <span>Parar</span>
          </button>
        </div>

        {/* Modo: Ler ao Apontar ou Focar */}
        <div className={styles.featureRow}>
          <button
            type="button"
            role="switch"
            aria-checked={hoverMode}
            className={`${styles.switchBtn} ${hoverMode ? styles.switchActive : ''}`}
            onClick={toggleHoverMode}
            aria-label="Alternar leitura ao apontar mouse ou focar com teclado"
          >
            <span className={styles.switchLeft}>
              <FaHandPointer aria-hidden="true" />
              <span>Ler ao Focar / Apontar</span>
            </span>
            <span className={styles.switchIndicator}>
              {hoverMode ? 'ATIVADO' : 'DESLIGADO'}
            </span>
          </button>
        </div>

        {/* Velocidade da fala */}
        <div className={styles.rateSelector} role="group" aria-label="Velocidade da voz">
          <span className={styles.rateLabel}>Velocidade:</span>
          <div className={styles.rateButtons}>
            {rates.map((r) => (
              <button
                key={r}
                type="button"
                className={`${styles.rateBtn} ${rate === r ? styles.rateActive : ''}`}
                onClick={() => setSpeechRate(r)}
                aria-pressed={rate === r}
                aria-label={`Definir velocidade em ${r} vezes`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>

        {/* Transcrição em tempo real */}
        {isReading && currentText && (
          <div
            className={styles.transcriptBox}
            aria-live="polite"
            aria-atomic="true"
          >
            <span className={styles.transcriptLabel}>Lendo agora:</span>
            <p className={styles.transcriptText}>{currentText}</p>
          </div>
        )}
      </div>
    </aside>
  );
};
