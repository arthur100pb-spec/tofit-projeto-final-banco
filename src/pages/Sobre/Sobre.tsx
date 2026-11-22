import styles from './sobre.module.scss';

export default function Sobre() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.stmain}>
      <article className={styles.textos}>
        <h2>Quem somos nós?</h2>

        <p>
          Somos duas primas unidas pela paixão por movimento, estilo e bem-estar. A <strong>Tô fiT</strong> nasceu do desejo de transformar o guarda-roupa fitness em sinônimo de liberdade, sustentação e autoestima.
        </p>

        <p>
          Criamos peças que acompanham seu ritmo diário — do treino mais intenso ao descanso merecido. Com modelagens exclusivas que atendem do <strong>Slim ao Plus Size</strong>, priorizamos tecidos que abraçam o corpo sem marcar ou apertar.
        </p>
      </article>

      <img
        src="https://res.cloudinary.com/cguwf6ce/image/upload/v1793724717/vktwcfn2gxx6fqon3uve.jpg"
        alt="Duas mulheres sorridentes, primas e fundadoras da marca Tô fiT, posando juntas vestindo conjuntos de moda fitness da coleção"
        className={styles.jpgsobre}
        loading="lazy"
      />
    </main>
  );
}
