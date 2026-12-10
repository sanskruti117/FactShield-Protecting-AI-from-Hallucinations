import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('factshield_user');
    return saved ? JSON.parse(saved) : { name: 'Demo Researcher', email: 'demo@factshield.ai' };
  });

  const [token, setToken] = useState(() => localStorage.getItem('factshield_token') || 'demo_token');

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('factshield_user', JSON.stringify(res.user));
    localStorage.setItem('factshield_token', res.token);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await authApi.register({ name, email, password });
    setUser(res.user);
    setToken(res.token);
    localStorage.setItem('factshield_user', JSON.stringify(res.user));
    localStorage.setItem('factshield_token', res.token);
    return res;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('factshield_user');
    localStorage.removeItem('factshield_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
