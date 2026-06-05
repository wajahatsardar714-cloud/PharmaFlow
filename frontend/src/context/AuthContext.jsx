import { createContext, useContext, useMemo, useState } from 'react';
import { clearAuth, getAuth, saveAuth, updateStoredUser } from '../lib/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const initialAuth = getAuth();
  const [token, setToken] = useState(initialAuth.token);
  const [user, setUser] = useState(initialAuth.user);

  const login = (payload, remember) => {
    saveAuth(payload.token, payload.user, remember);
    setToken(payload.token);
    setUser(payload.user);
  };

  const logout = () => {
    clearAuth();
    setToken(null);
    setUser(null);
  };

  const updateUser = (nextUser) => {
    setUser(nextUser);
    updateStoredUser(nextUser);
  };

  const value = useMemo(
    () => ({ token, user, login, logout, setUser, updateUser }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
