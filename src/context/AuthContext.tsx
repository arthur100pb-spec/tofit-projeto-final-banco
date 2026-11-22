import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/ecommerce';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, senha?: string, nome?: string, cpf?: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'tofit_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Erro ao salvar usuário no localStorage:', e);
    }
  }, [user]);

  const login = (email: string, _senha?: string, nome?: string, cpf?: string): boolean => {
    if (!email) return false;
    
    // Se o nome não for fornecido, extrai a parte anterior do arroba no e-mail como apelido amigável
    const nomeFormatado = nome && nome.trim().length > 0 
      ? nome.trim() 
      : email.split('@')[0].replace(/[._-]/g, ' ');

    const capitalize = (str: string) =>
      str.charAt(0).toUpperCase() + str.slice(1);

    const loggedUser: User = {
      email: email.trim(),
      nome: capitalize(nomeFormatado),
      cpf: cpf ? cpf.trim() : undefined,
    };

    setUser(loggedUser);
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
