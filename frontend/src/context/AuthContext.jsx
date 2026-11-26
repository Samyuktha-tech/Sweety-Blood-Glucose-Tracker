
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    const receivedToken =
      response.data.token || response.data.data?.token;

    if (!receivedToken) {
      throw new Error("Login succeeded but no token was returned.");
    }

    localStorage.setItem("token", receivedToken);
    setToken(receivedToken);
  };

  const register = async (name, email, password) => {
    return api.post("/auth/register", {
      name,
      email,
      password
    });
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
