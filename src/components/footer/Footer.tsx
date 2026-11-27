import React from 'react';
import { Link } from 'react-router-dom';
import styles from './footer.module.scss';
import {
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
  FaEnvelope,
  FaClock,
  FaCreditCard,
  FaPix,
  FaShieldHalved,
} from 'react-icons/fa6';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.rodape} role="contentinfo" aria-label="Rodapé do site Tô fiT">
      {/* Grade Principal do Rodapé com Seções Semânticas */}
      <div className={styles.container}>
        {/* Coluna 1: Marca e Redes Sociais */}
        <section className={styles.colunaMarca} aria-label="Identidade e Redes Sociais">
          <h2 className={styles.logoFooter}>
            <Link to="/" aria-label="Tô fiT Moda Fitness - Ir para a página inicial">
              Tô fiT
            </Link>
          </h2>
          <p className={styles.slogan}>
            Moda fitness feminina inclusiva feita para abraçar seu corpo e potencializar sua força do <strong>Slim ao Plus Size</strong>.
          </p>

          <div className={styles.redesSociais}>
            <span className={styles.tituloRedes}>Siga a Tô fiT nas redes sociais</span>
            <div className={styles.iconesRedes}>
              <a
                href="https://www.instagram.com/tofitmcz/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="Siga a Tô fiT no Instagram (abre em uma nova aba)"
                title="Instagram da Tô fiT"
              >
                <FaInstagram aria-hidden="true" />
              </a>

              <a
                href="https://www.tiktok.com/@tofitmcz?_r=1&_t=ZS-9BgfUX66m9A"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="Siga a Tô fiT no TikTok (abre em uma nova aba)"
                title="TikTok da Tô fiT"
              >
                <FaTiktok aria-hidden="true" />
              </a>

              <a
                href="https://wa.me/5582998048249"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                aria-label="Fale conosco no WhatsApp (abre em uma nova aba)"
                title="WhatsApp Oficial"
              >
                <FaWhatsapp aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Coluna 2: Institucional */}
        <nav className={styles.colunaLinks} aria-label="Links Institucionais">
          <h3 className={styles.tituloColuna}>Institucional</h3>
          <ul className={styles.listaLinks}>
            <li>
              <Link to="/Sobre" title="Conheça a história da Tô fiT">
                Sobre a Tô fiT
              </Link>
            </li>
            <li>
              <a
                href="https://wa.me/5582998048249"
                target="_blank"
                rel="noopener noreferrer"
                title="Atendimento ao cliente pelo WhatsApp"
              >
                Atendimento
              </a>
            </li>
            <li>
              <Link to="/login" title="Acessar minha conta">
                Minha Conta
              </Link>
            </li>
          </ul>
        </nav>

        {/* Coluna 3: Políticas da Loja */}
        <nav className={styles.colunaLinks} aria-label="Políticas da Loja">
          <h3 className={styles.tituloColuna}>Políticas da Loja</h3>
          <ul className={styles.listaLinks}>
            <li>
              <Link to="/Trocas#trocas-devolucoes" title="Política de Trocas e Devoluções">
                Trocas e Devoluções
              </Link>
            </li>
            <li>
              <Link to="/Trocas#prazos-entregas" title="Termos e Prazos de Envio">
                Prazos e Entregas
              </Link>
            </li>
            <li>
              <Link to="/Trocas#privacidade-seguranca" title="Termos de Privacidade e Segurança">
                Privacidade e Segurança
              </Link>
            </li>
          </ul>
        </nav>

        {/* Coluna 4: Horários e Contato */}
        <section className={styles.colunaContato} aria-label="Horários e Atendimento">
          <h3 className={styles.tituloColuna}>Horários & Contato</h3>
          
          <div className={styles.infoBloco}>
            <div className={styles.infoItem}>
              <FaClock className={styles.infoIcon} aria-hidden="true" />
              <div>
                <strong>SEG. a SEX.:</strong> 7h30 às 17h00
                <br />
                <strong>SÁBADO:</strong> 8h00 às 14h00
              </div>
            </div>

            <div className={styles.infoItem}>
              <FaWhatsapp className={styles.infoIcon} aria-hidden="true" />
              <a
                href="https://wa.me/5582998048249"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contatoLink}
                aria-label="WhatsApp de suporte: (82) 99804-8249"
              >
                (82) 99804-8249
              </a>
            </div>

            <div className={styles.infoItem}>
              <FaEnvelope className={styles.infoIcon} aria-hidden="true" />
              <a
                href="mailto:admtofiit@gmail.com"
                className={styles.contatoLink}
                aria-label="E-mail de contato: admtofiit@gmail.com"
              >
                admtofiit@gmail.com
              </a>
            </div>
          </div>
        </section>

        {/* Coluna 5: Formas de Pagamento e Segurança */}
        <section className={styles.colunaPagamento} aria-label="Formas de Pagamento e Segurança">
          <h3 className={styles.tituloColuna}>Formas de Pagamento</h3>
          
          <div className={styles.pagamentosLista}>
            <div className={styles.pagamentoItem}>
              <FaPix className={styles.pagamentoIconPix} aria-hidden="true" />
              <div className={styles.pagamentoTexto}>
                <strong>Pix</strong>
                <span className={styles.tagDesconto}>5% OFF</span>
              </div>
            </div>

            <div className={styles.pagamentoItem}>
              <FaCreditCard className={styles.pagamentoIconCard} aria-hidden="true" />
              <div className={styles.pagamentoTexto}>
                <strong>Cartão de Crédito</strong>
                <span>1x a 3x sem juros; 4x a 12x com acréscimo simulado</span>
              </div>
            </div>
          </div>

          <div className={styles.seloSeguranca}>
            <FaShieldHalved aria-hidden="true" />
            <span>Ambiente 100% Seguro & Protegido</span>
          </div>
        </section>
      </div>

      {/* Faixa Inferior de Direitos Autorais */}
      <div className={styles.barraInferior}>
        <div className={styles.barraInferiorContainer}>
          <p>© {currentYear} Tô fiT Moda Fitness. Todos os direitos reservados.</p>
          <p className={styles.creditos}>
            Desenvolvido por: <strong>Camilla, Artur e Victor</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};
