import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize from storage or default to Citizen demo
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('civic_token');
      const savedUser = localStorage.getItem('civic_user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          localStorage.removeItem('civic_token');
          localStorage.removeItem('civic_user');
        }
      } else {
        // Automatically login as Citizen demo user for seamless zero-barrier preview
        try {
          const res = await authAPI.demoLogin('citizen');
          localStorage.setItem('civic_token', res.data.token);
          localStorage.setItem('civic_user', JSON.stringify(res.data));
          setUser(res.data);
        } catch (err) {
          console.warn('Initial demo login failed:', err.message);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login(email, password);
    localStorage.setItem('civic_token', res.data.token);
    localStorage.setItem('civic_user', JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const register = async (userData) => {
    const res = await authAPI.register(userData);
    localStorage.setItem('civic_token', res.data.token);
    localStorage.setItem('civic_user', JSON.stringify(res.data));
    setUser(res.data);
    return res.data;
  };

  const switchDemoRole = async (role, department) => {
    setLoading(true);
    try {
      const res = await authAPI.demoLogin(role, department);
      localStorage.setItem('civic_token', res.data.token);
      localStorage.setItem('civic_user', JSON.stringify(res.data));
      setUser(res.data);
      return res.data;
    } catch (err) {
      console.error('Failed to switch role:', err);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('civic_token');
    localStorage.removeItem('civic_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, switchDemoRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
