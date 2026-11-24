import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types/ecommerce';
import { apiRequest } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, senha?: string, nome?: string, cpf?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ user: User }>('/api/auth/me')
      .then((response) => setUser(response.user))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, senha = '', nome?: string, cpf?: string): Promise<boolean> => {
    setAuthError(null);
    setIsLoading(true);
    try {
      const endpoint = nome !== undefined ? '/api/auth/register' : '/api/auth/login';
      const body = nome !== undefined
        ? { email, senha, nome, cpf }
        : { identificador: email, senha };
      const response = await apiRequest<{ user: User }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setUser(response.user);
      return true;
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Não foi possível entrar.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await apiRequest<void>('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
        authError,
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
