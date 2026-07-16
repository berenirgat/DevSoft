import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiFetch } from '../utils/api';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  billingAddress?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (userData: { token: string; id: number; name: string; email: string; role: string; billingAddress?: string }) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const login = (userData: { token: string; id: number; name: string; email: string; role: string; billingAddress?: string }) => {
    localStorage.setItem('token', userData.token);
    setToken(userData.token);
    setUser({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      billingAddress: userData.billingAddress,
    });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch('/auth/me');
      setUser(data);
    } catch (err) {
      console.error("Kullanıcı bilgileri doğrulanamadı, çıkış yapılıyor...", err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth bir AuthProvider içerisinde kullanılmalıdır.');
  }
  return context;
};
