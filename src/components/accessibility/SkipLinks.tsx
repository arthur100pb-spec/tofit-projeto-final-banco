import React from 'react';
import styles from './skipLinks.module.scss';

export const SkipLinks: React.FC = () => {
  return (
    <nav className={styles.skipLinksNav} aria-label="Atalhos de acessibilidade para navegação rápida">
      <a href="#main-content" className={styles.skipLink}>
        Pular para o conteúdo principal (Atalho 1)
      </a>
      <a href="#menu-principal" className={styles.skipLink}>
        Pular para o menu de navegação (Atalho 2)
      </a>
      <a href="#leitor-de-voz" className={styles.skipLink}>
        Pular para o leitor de voz (Atalho 3)
      </a>
    </nav>
  );
};
