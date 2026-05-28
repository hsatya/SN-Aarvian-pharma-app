import React, { createContext, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Will hold { id, role, first_name, ... }
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password });
      setUser({
        id: response.data.user.id,
        email: response.data.user.email,
        role: response.data.profile.role,
        ...response.data.profile
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
