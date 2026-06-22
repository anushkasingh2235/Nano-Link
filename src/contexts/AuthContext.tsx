import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types/index.js";
import { api } from "../lib/axios.js";
import { useToast } from "./ToastContext.js";

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    // Read local cache and double check validity
    const initAuth = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        setAccessToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Asynchronously check with backend to verify session is still green
        try {
          const { data } = await api.post("/auth/refresh");
          setAccessToken(data.accessToken);
          setUser(data.user);
          localStorage.setItem("accessToken", data.accessToken);
          localStorage.setItem("user", JSON.stringify(data.user));
        } catch (err) {
          console.warn("Session check expired or invalid, logging out:", err);
          handleClearState();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const handleClearState = React.useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setAccessToken(data.accessToken);
      setUser(data.user);
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      showToast(`Welcome back, ${data.user.name}!`, "success");
    } catch (err: any) {
      const msg = err.response?.data?.error || "Login failed. Please verify your credentials.";
      showToast(msg, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const register = React.useCallback(async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      setAccessToken(data.accessToken);
      setUser(data.user);
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));
      showToast(`Registration successful! Welcome, ${name}!`, "success");
    } catch (err: any) {
      const msg = err.response?.data?.error || "Registration failed.";
      showToast(msg, "error");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  const logout = React.useCallback(async () => {
    setIsLoading(true);
    try {
      await api.post("/auth/logout");
      showToast("Successfully logged out. Guard your links!", "info");
    } catch (err) {
      console.error("Logout backend error:", err);
    } finally {
      handleClearState();
      setIsLoading(false);
    }
  }, [showToast, handleClearState]);

  const checkAuth = React.useCallback(async () => {
    try {
      const { data } = await api.post("/auth/refresh");
      setAccessToken(data.accessToken);
      setUser(data.user);
    } catch (error) {
      handleClearState();
    }
  }, [handleClearState]);

  const contextValue = React.useMemo(() => ({
    user,
    accessToken,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    checkAuth,
  }), [user, accessToken, isLoading, login, register, logout, checkAuth]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
