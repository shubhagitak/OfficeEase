import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('officeease_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await authService.getMe();
      setUser(response.data.user);
    } catch {
      localStorage.removeItem('officeease_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener('officeease:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('officeease:unauthorized', handleUnauthorized);
    };
  }, [loadUser]);

  const login = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      localStorage.setItem('officeease_token', response.data.token);
      setUser(response.data.user);
      return response.data.user;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Unable to sign in.'));
    }
  };

  const register = async (payload) => {
    try {
      const response = await authService.register(payload);
      localStorage.setItem('officeease_token', response.data.token);
      setUser(response.data.user);
      return response.data.user;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Unable to register account.'));
    }
  };

  const logout = () => {
    localStorage.removeItem('officeease_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
