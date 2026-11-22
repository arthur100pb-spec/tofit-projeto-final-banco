import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './login.module.scss';
import { useVoiceReader } from '../../context/VoiceReaderContext';
import { useAuth } from '../../context/AuthContext';

const Login: React.FC = () => {
  const [modoCadastrando, setModoCadastro] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  
  const { isAccessibilityOpen, speakText } = useVoiceReader();
  const { user, isAuthenticated, login, logout } = useAuth();
  const navigate = useNavigate();

  const formatarCpf = (valor: string) => {
    const numeros = valor.replace(/\D/g, '').slice(0, 11);
    if (numeros.length <= 3) return numeros;
    if (numeros.length <= 6) return `${numeros.slice(0, 3)}.${numeros.slice(3)}`;
    if (numeros.length <= 9) return `${numeros.slice(0, 3)}.${numeros.slice(3, 6)}.${numeros.slice(6)}`;
    return `${numeros.slice(0, 3)}.${numeros.slice(3, 6)}.${numeros.slice(6, 9)}-${numeros.slice(9, 11)}`;
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCpf(formatarCpf(e.target.value));
  };

  const handleSubmissao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const sucesso = login(
      email,
      senha,
      modoCadastrando ? nome : undefined,
      modoCadastrando ? cpf : undefined
    );
    if (sucesso) {
      const msg = modoCadastrando
        ? 'Conta criada com sucesso! Seja muito bem-vinda(o) à Tô fiT.'
        : 'Login realizado com sucesso! Bem-vinda(o) de volta à Tô fiT.';

      if (isAccessibilityOpen) {
        speakText(msg);
      }

      // Redireciona para a página principal após o login
      navigate('/');
    }
  };

  const handleEsqueciSenha = () => {
    if (isAccessibilityOpen) {
      speakText('Instruções de recuperação de senha foram enviadas para o seu e-mail.');
    } else {
      alert('Instruções de recuperação de senha foram enviadas para o seu e-mail.');
    }
  };

  // Se o usuário já estiver autenticado, exibe tela amigável
  if (isAuthenticated && user) {
    return (
      <main id="main-content" tabIndex={-1} className={styles.container}>
        <section className={`${styles.card} ${styles.perfilCard}`} aria-labelledby="titulo-boas-vindas">
          <h2 id="titulo-boas-vindas" className={styles.perfilTitulo}>
            Olá, {user.nome}!
          </h2>
          <p className={styles.perfilDescricao}>
            Você já está conectado à sua conta na Tô fiT com: <br />
            <strong className={styles.perfilDestaque}>{user.email}</strong>
            {user.cpf && (
              <span className={styles.perfilCpf}>
                CPF: <strong className={styles.perfilDestaque}>{user.cpf}</strong>
              </span>
            )}
          </p>
          <div className={styles.perfilBotoes}>
            <Link to="/" className={`${styles.bttn} ${styles.bttnLink}`}>
              Ir para a Página Inicial
            </Link>
            <button
              type="button"
              className={`${styles.bttn} ${styles.bttnLogout}`}
              onClick={() => {
                logout();
                if (isAccessibilityOpen) speakText('Você saiu da sua conta.');
              }}
            >
              Sair desta Conta
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.container}>
      <form
        className={styles.card}
        onSubmit={handleSubmissao}
        aria-label={modoCadastrando ? 'Formulário de cadastro da Tô fiT' : 'Formulário de login da Tô fiT'}
      >
        {/* Navegação entre abas de Login e Cadastro acessível */}
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Opções de acesso à conta"
        >
          <button 
            type="button"
            role="tab"
            id="tab-login"
            aria-selected={!modoCadastrando}
            aria-controls="painel-credenciais"
            className={!modoCadastrando ? styles.active : ''} 
            onClick={() => setModoCadastro(false)}
          >
            Entrar
          </button>
          <button 
            type="button"
            role="tab"
            id="tab-cadastro"
            aria-selected={modoCadastrando}
            aria-controls="painel-credenciais"
            className={modoCadastrando ? styles.active : ''} 
            onClick={() => setModoCadastro(true)}
          >
            Cadastrar
          </button>
        </div>

        <fieldset id="painel-credenciais" className={styles.fieldsetForm} aria-labelledby={modoCadastrando ? 'tab-cadastro' : 'tab-login'}>
          <legend className="sr-only">
            {modoCadastrando ? 'Dados para cadastro na Tô fiT' : 'Credenciais de acesso à conta'}
          </legend>

          {modoCadastrando && (
            <>
              <div className={styles.campoGrupo}>
                <label htmlFor="input-nome" className="sr-only">
                  Nome completo
                </label>
                <input
                  id="input-nome"
                  name="name"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome completo"
                  autoComplete="name"
                  required
                  aria-required="true"
                />
              </div>

              <div className={styles.campoGrupo}>
                <label htmlFor="input-cpf" className="sr-only">
                  CPF
                </label>
                <input
                  id="input-cpf"
                  name="cpf"
                  type="text"
                  value={cpf}
                  onChange={handleCpfChange}
                  placeholder="CPF (000.000.000-00)"
                  inputMode="numeric"
                  maxLength={14}
                  required
                  aria-required="true"
                />
              </div>
            </>
          )}

          <div className={styles.campoGrupo}>
            <label htmlFor="input-email" className="sr-only">
              {modoCadastrando ? 'Endereço de E-mail' : 'E-mail ou CPF'}
            </label>
            <input
              id="input-email"
              name="email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={modoCadastrando ? 'E-mail' : 'E-mail ou CPF'}
              autoComplete={modoCadastrando ? 'email' : 'username'}
              required
              aria-required="true"
            />
          </div>

          <div className={styles.campoGrupo}>
            <label htmlFor="input-senha" className="sr-only">
              Senha de acesso
            </label>
            <input
              id="input-senha"
              name="password"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Senha"
              autoComplete={modoCadastrando ? 'new-password' : 'current-password'}
              required
              aria-required="true"
            />
          </div>
        </fieldset>

        {modoCadastrando ? (
          <button
            type="submit"
            className={styles.bttn}
            aria-label="Concluir e criar conta na Tô fiT"
          >
            Criar Minha Conta
          </button>
        ) : (
          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.bttn}
              aria-label="Entrar na minha conta Tô fiT"
            >
              Entrar
            </button>
            <button
              type="button"
              className={styles.bttn}
              onClick={handleEsqueciSenha}
              aria-label="Recuperar senha de acesso à conta"
            >
              Esqueci senha
            </button>
          </div>
        )}
      </form>
    </main>
  );
};

export default Login;
