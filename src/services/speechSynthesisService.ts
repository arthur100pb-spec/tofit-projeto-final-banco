/**
 * Serviço de Síntese de Voz (Text-to-Speech) utilizando a Web Speech API
 * Otimizado para acessibilidade e navegação de pessoas não videntes em português (pt-BR).
 */

export interface SpeechOptions {
  rate?: number; // 0.8 a 1.5
  pitch?: number; // Tom de voz
  volume?: number; // 0 a 1
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: unknown) => void;
  onBoundary?: (charIndex: number, textChunk: string) => void;
}

class SpeechSynthesisService {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeakingInternal = false;
  private isPausedInternal = false;
  private keepAliveTimer: number | null = null;
  private playbackId = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();

      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  public isSupported(): boolean {
    return this.synth !== null;
  }

  private loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
  }

  /**
   * Obtém a melhor voz em português (priorizando pt-BR)
   */
  public getPortugueseVoice(): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    if (this.voices.length === 0) {
      this.loadVoices();
    }

    // 1. Procura voz explícita pt-BR
    const ptBR = this.voices.find(
      (v) => v.lang === 'pt-BR' || v.lang === 'pt_BR'
    );
    if (ptBR) return ptBR;

    // 2. Procura qualquer voz que comece com pt
    const ptAny = this.voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
    if (ptAny) return ptAny;

    // 3. Fallback para voz padrão do sistema
    return this.voices.find((v) => v.default) || this.voices[0] || null;
  }

  /**
   * Divide textos longos em sentenças/pedaços para evitar o bug conhecido do Chrome
   * onde a síntese para após ~15 segundos.
   */
  private splitTextIntoChunks(text: string): string[] {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];

    // Quebra por pontuação final (. ? ! : ;) mantendo pontuação
    const sentences = cleaned.match(/[^.!?:]+[.!?:]?/g) || [cleaned];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      const s = sentence.trim();
      if (!s) continue;

      if ((currentChunk + ' ' + s).length < 180) {
        currentChunk = currentChunk ? `${currentChunk} ${s}` : s;
      } else {
        if (currentChunk) chunks.push(currentChunk);
        currentChunk = s;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk);
    }

    return chunks.length > 0 ? chunks : [cleaned];
  }

  /**
   * Fala uma sequência de textos com callbacks de progresso e encerramento
   */
  public speak(text: string, options: SpeechOptions = {}): void {
    if (!this.synth) {
      console.warn('SpeechSynthesis não é suportado neste navegador.');
      return;
    }

    // Para qualquer fala anterior
    this.stop();
    const playbackId = ++this.playbackId;

    const chunks = this.splitTextIntoChunks(text);
    if (chunks.length === 0) return;

    this.isSpeakingInternal = true;
    this.isPausedInternal = false;

    // Workaround para bug do Chrome que congela falas longas
    this.startKeepAlive();

    const voice = this.getPortugueseVoice();
    let currentChunkIndex = 0;

    const playNextChunk = () => {
      if (playbackId !== this.playbackId) return;

      if (!this.synth || !this.isSpeakingInternal) {
        this.cleanup();
        return;
      }

      if (currentChunkIndex >= chunks.length) {
        this.cleanup();
        if (options.onEnd) options.onEnd();
        return;
      }

      const chunk = chunks[currentChunkIndex];
      const utterance = new SpeechSynthesisUtterance(chunk);
      this.currentUtterance = utterance;

      utterance.lang = 'pt-BR';
      if (voice) utterance.voice = voice;
      utterance.rate = options.rate ?? 1.0;
      utterance.pitch = options.pitch ?? 1.0;
      utterance.volume = options.volume ?? 1.0;

      if (currentChunkIndex === 0 && options.onStart) {
        options.onStart();
      }

      if (options.onBoundary) {
        options.onBoundary(currentChunkIndex, chunk);
      }

      utterance.onend = () => {
        if (playbackId !== this.playbackId) return;
        currentChunkIndex++;
        window.setTimeout(playNextChunk, 50);
      };

      utterance.onerror = (e) => {
        if (playbackId !== this.playbackId) return;
        // Se foi cancelado intencionalmente, não é erro crítico
        if (e.error === 'canceled' || e.error === 'interrupted') {
          this.cleanup();
          return;
        }
        console.error('Erro na síntese de voz:', e);
        this.cleanup();
        if (options.onError) options.onError(e);
      };

      this.synth.speak(utterance);
    };

    playNextChunk();
  }

  public pause(): void {
    if (this.synth && this.isSpeakingInternal && !this.isPausedInternal) {
      this.synth.pause();
      this.isPausedInternal = true;
    }
  }

  public resume(): void {
    if (this.synth && this.isPausedInternal) {
      this.synth.resume();
      this.isPausedInternal = false;
    }
  }

  public stop(): void {
    this.playbackId++;
    if (this.synth) {
      this.synth.cancel();
    }
    this.cleanup();
  }

  private cleanup(): void {
    this.isSpeakingInternal = false;
    this.isPausedInternal = false;
    this.currentUtterance = null;
    this.stopKeepAlive();
  }

  private startKeepAlive(): void {
    this.stopKeepAlive();
    // No Chrome, o sintetizador pode pausar sozinho se não receber ping a cada 10s
    this.keepAliveTimer = window.setInterval(() => {
      if (this.synth && this.isSpeakingInternal && !this.isPausedInternal) {
        this.synth.pause();
        this.synth.resume();
      }
    }, 10000);
  }

  private stopKeepAlive(): void {
    if (this.keepAliveTimer !== null) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  public isSpeaking(): boolean {
    return this.isSpeakingInternal;
  }

  public isPaused(): boolean {
    return this.isPausedInternal;
  }

  public getCurrentUtterance(): SpeechSynthesisUtterance | null {
    return this.currentUtterance;
  }
}

export const speechService = new SpeechSynthesisService();
