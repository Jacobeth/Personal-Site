import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

interface AdminContextValue {
  isAdmin: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextValue>({
  isAdmin: false,
  login: async () => false,
  logout: () => {},
});

const TOKEN_KEY = "admin_token";

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) setIsAdmin(true);
  }, []);

  async function login(password: string): Promise<boolean> {
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) return false;
      const { token } = await res.json();
      sessionStorage.setItem(TOKEN_KEY, token);
      setIsAdmin(true);
      return true;
    } catch {
      return false;
    }
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setIsAdmin(false);
  }

  return (
    <AdminContext.Provider value={{ isAdmin, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}
