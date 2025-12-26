'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    axios.defaults.withCredentials = true;
    checkUserLoggedIn();
  }, []);

  // Check if user is logged in
  const checkUserLoggedIn = async () => {
    try {
      // We assume there's an API route that returns the current user if the token is valid
      // But since we are using HttpOnly cookies, we rely on the backend to validate.
      // We'll add a 'me' endpoint call here.
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
        withCredentials: true
      });
      setUser(res.data.data);
    } catch (error) {
      // This is expected if the user is not logged in, so we don't log an error to console
      // to avoid 401 noise in the dev console.
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Register
  const register = async (userData) => {
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, userData);
      return res.data;
    } catch (error) {
        const message = error.response?.data?.message || error.message || 'Registration failed';
        throw { message };
    }
  };

  // Verify Register
  const verifyRegister = async (data) => {
      try {
          const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-register`, data);
          setUser(res.data.user);
          router.push('/');
          return res.data;
      } catch (error) {
          const message = error.response?.data?.message || error.message || 'Verification failed';
          throw { message };
      }
  }

  // Login
  const login = async (userData) => {
      try {
          const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, userData);
          if (res.data?.user) {
              setUser(res.data.user);
              router.push('/');
          }
          return res.data;
      } catch (error) {
          const message = error.response?.data?.message || error.message || 'Login failed';
          throw { message };
      }
  };

  // Verify Login
  const verifyLogin = async (data) => {
      try {
          const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-login`, data);
          setUser(res.data.user);
          router.push('/');
          return res.data;
      } catch (error) {
          const message = error.response?.data?.message || error.message || 'Verification failed';
          throw { message };
      }
  }

  // Logout
  const logout = async () => {
    try {
      await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`);
      localStorage.removeItem('token');
      setUser(null);
      router.push('/login');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, verifyRegister, login, verifyLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
