
import { createContext, useContext, useState } from "react";
import {
  loginUser,
  registerUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("aureliaUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("aureliaToken")
  );

  const saveSession = (data) => {
    localStorage.setItem("aureliaToken", data.token);
    localStorage.setItem("aureliaUser", JSON.stringify({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
    }));

    setToken(data.token);
    setUser({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role,
    });
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    saveSession(data);
    return data;
  };

  const register = async (userData) => {
    const data = await registerUser(userData);
    saveSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("aureliaToken");
    localStorage.removeItem("aureliaUser");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
