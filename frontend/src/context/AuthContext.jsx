/* eslint-disable react-refresh/only-export-components */
// context/AuthContext.jsx
import { createContext, useState, useEffect } from "react";
import api from "../utils/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (savedUser && token) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    setLoading(false);
  }, []);

  const login = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", userData.token);
    api.defaults.headers.common["Authorization"] = `Bearer ${userData.token}`;
    setUser(userData);
  };

  const updateProfile = (profilePatch) => {
    try {
      const stored = localStorage.getItem("user");
      const current = stored ? JSON.parse(stored) : user || {};
      const merged = { ...current, ...profilePatch };
      localStorage.setItem("user", JSON.stringify(merged));
      setUser(merged);
    } catch (e) {
      console.error("Failed to update profile:", e);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
    // use replace so back button doesn't take user to an intermediate welcome page
    try {
      window.location.replace("/login");
    } catch (err) {
      console.warn('redirect fallback failed', err);
      // fallback
      window.location.href = "/login";
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
