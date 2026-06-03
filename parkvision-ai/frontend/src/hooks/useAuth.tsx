import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import api from "@/api/client";

interface User { id: number; name: string; email: string; is_admin: boolean; }
interface Ctx { user: User | null; login: (e:string,p:string)=>Promise<void>; register:(n:string,e:string,p:string)=>Promise<void>; logout:()=>void; loading: boolean; }
const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User|null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) { setLoading(false); return; }
    api.get("/auth/me").then(r => setUser(r.data)).catch(() => localStorage.removeItem("token")).finally(()=>setLoading(false));
  }, []);
  const login = async (email: string, password: string) => {
    const form = new URLSearchParams({ username: email, password });
    const r = await api.post("/auth/login", form, { headers: { "Content-Type": "application/x-www-form-urlencoded" }});
    localStorage.setItem("token", r.data.access_token);
    const me = await api.get("/auth/me"); setUser(me.data);
  };
  const register = async (name: string, email: string, password: string) => {
    await api.post("/auth/register", { name, email, password });
    await login(email, password);
  };
  const logout = () => { localStorage.removeItem("token"); setUser(null); };
  return <AuthCtx.Provider value={{user, login, register, logout, loading}}>{children}</AuthCtx.Provider>;
}
