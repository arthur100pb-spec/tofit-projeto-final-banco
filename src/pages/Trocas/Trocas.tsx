import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import styles from './trocas.module.scss';

const fadeInUp = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function Trocas() {
  const { hash } = useLocation();

  useEffect(() => {
    const id = hash.replace('#', '') || 'trocas-devolucoes';
    const timer = window.setTimeout(() => {
      const section = document.getElementById(id);
      if (!section) return;
      const details = section.querySelector('details');
      if (details) details.open = true;
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      section.querySelector<HTMLElement>('summary')?.focus({ preventScroll: true });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [hash]);

  return (
    <motion.main 
      id="main-content"
      tabIndex={-1}
      className={styles.main}
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <motion.header className={styles.header} variants={fadeInUp}>
        <h1>Política de Trocas e Devoluções</h1>
        <p className={styles.intro}>
          Olá, maravilhosas! A transparência com vocês é um dos nossos maiores pilares. Reunimos aqui os pontos essenciais da nossa política de trocas e devoluções: sempre em conformidade com o Código de Defesa do Consumidor para garantir a sua total tranquilidade.
        </p>
      </motion.header>

      <section aria-label="Seções detalhadas de troca por categoria">
        <motion.article 
          id="trocas-devolucoes"
          className={styles.card}
          variants={fadeInUp}
          whileHover={{ scale: 1.01 }}
        >
          <details>
            <summary>
              <h2>Linha fiT</h2>
            </summary>
            <p><strong>Prazo:</strong> Até 7 dias corridos após o recebimento para solicitar troca ou devolução (por tamanho, modelo ou defeito).</p>
            <p><strong>Condições gerais:</strong> A peça deve estar impecável! (sem indícios de uso, sem odores, sem ter sido lavada e com todas as etiquetas originais fixadas.)</p>
            <div className={styles.destaque}>
              <strong>Atenção a peças claras e brancas:</strong> Faça a prova com cuidado (evitando contato com maquiagem, desodorantes e cremes). Peças com manchas não serão aceitas na triagem.
            </div>
          </details>
        </motion.article>
        
        <motion.article 
          className={styles.card}
          variants={fadeInUp}
          whileHover={{ scale: 1.01 }}
        >
          <details>
            <summary>
              <h2>Como Funciona o Processo</h2>
            </summary>
            <p><strong>1. Passo a passo:</strong> Acione nosso suporte informando o número do pedido, motivo e fotos (essencial em caso de defeito).</p>
            <p><strong>2. Triagem de qualidade:</strong> Ao chegar, a peça passa por inspeção rigorosa. Sinais de uso, manchas, odores ou falta de etiquetas invalidam o pedido e a peça é devolvida ao remetente.</p>
          </details>
        </motion.article>

        <motion.article
          id="prazos-entregas"
          className={styles.card}
          variants={fadeInUp}
          whileHover={{ scale: 1.01 }}
        >
          <details open>
            <summary><h2>Prazos e Entregas</h2></summary>
            <p><strong>Simulação acadêmica:</strong> o prazo é calculado no checkout conforme CEP e UF. Alagoas: 2 a 4 dias úteis; Nordeste: 3 a 6; Sul e Sudeste: 5 a 8; Centro-Oeste: 6 a 9; Norte: 8 a 12.</p>
            <p><strong>Retirada na loja:</strong> disponível em até 1 dia útil após a confirmação fictícia do pedido. Finais de semana, feriados e áreas de difícil acesso podem ampliar o prazo.</p>
            <p><strong>Acompanhamento:</strong> o pedido e a previsão ficam registrados na conta. Os pagamentos e códigos de rastreio deste projeto são apenas demonstrativos.</p>
          </details>
        </motion.article>

        <motion.article
          id="privacidade-seguranca"
          className={styles.card}
          variants={fadeInUp}
          whileHover={{ scale: 1.01 }}
        >
          <details>
            <summary><h2>Privacidade, LGPD e Segurança</h2></summary>
            <p><strong>Dados tratados:</strong> nome, e-mail, telefone, endereço e histórico do pedido são usados para cadastro, login, atendimento e simulação da compra, conforme a LGPD.</p>
            <p><strong>Finalidade e compartilhamento:</strong> os dados ficam no banco PostgreSQL hospedado na Neon e são processados pela aplicação hospedada na Vercel. Não são vendidos. O usuário pode solicitar acesso, correção ou exclusão pelo e-mail de atendimento.</p>
            <p><strong>Proteção:</strong> conexão HTTPS, senhas com hash, autenticação por cookie seguro, consultas SQL parametrizadas e limite de tentativas ajudam a proteger o sistema. Dados completos de cartão não são armazenados e nenhum pagamento é real.</p>
            <p><strong>Responsabilidade:</strong> use uma senha exclusiva e não informe dados financeiros reais. Por ser um projeto acadêmico, integrações de entrega e pagamento são simulações.</p>
          </details>
        </motion.article>

        <motion.section 
          className={styles.contactSupport}
          variants={fadeInUp}
          whileHover={{ scale: 1.01 }}
          aria-labelledby="titulo-suporte"
        >
          <h3 id="titulo-suporte">Precisa iniciar uma troca ou tirar dúvidas?</h3>
          <p>Clique no botão abaixo para falar direto com o nosso suporte.</p>
          <a 
            href="https://wa.me/5582998048249" 
            target="_blank" 
            rel="noopener noreferrer" 
            className={styles.btnPill}
            aria-label="Iniciar atendimento pelo WhatsApp (abre em uma nova aba)"
          >
            Iniciar Atendimento no WhatsApp
          </a>
        </motion.section>
      </section>
    </motion.main>
  );
}
