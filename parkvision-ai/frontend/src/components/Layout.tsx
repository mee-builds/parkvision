import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  History as HistoryIcon, 
  FileText, 
  Shield, 
  LogOut, 
  Moon, 
  Sun, 
  Map, 
  Menu, 
  X,
  User as UserIcon
} from "lucide-react";
import { useEffect, useState, ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  // Close sidebar drawer automatically when location path changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const items = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/image", label: "Image Detection", icon: ImageIcon },
    { to: "/video", label: "Video Detection", icon: VideoIcon },
    { to: "/slots", label: "Annotate Slots", icon: Map },
    { to: "/history", label: "Detection History", icon: HistoryIcon },
    { to: "/reports", label: "Export Reports", icon: FileText },
  ];
  if (user?.is_admin) items.push({ to: "/admin", label: "Admin Panel", icon: Shield });

  // Compute page title based on active path
  const activeItem = items.find(item => item.to === location.pathname);
  const pageTitle = activeItem ? activeItem.label : "ParkVision AI";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Dynamic Glassmorphic Top Header */}
      <header className="sticky top-0 w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 z-30 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsOpen(true)} 
            className="p-2 -ml-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          
          <Link to="/dashboard" className="text-xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <span>🅿️</span>
            <span className="hidden sm:inline">ParkVision AI</span>
          </Link>
          
          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-2 hidden sm:block"></div>
          
          <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 capitalize hidden sm:block">
            {pageTitle}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button 
            onClick={() => setDark(d => !d)} 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
            title="Toggle color theme"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* User Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <UserIcon size={12} />
            <span>{user?.name}</span>
          </div>

          {/* Logout Icon Button */}
          <button 
            onClick={() => { logout(); nav("/login"); }} 
            className="p-2 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 transition"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* Slide-out Sidebar Drawer Navigation Overlay */}
      {/* Backdrop */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 transition-opacity duration-300 animate-fade-in"
        />
      )}
      
      {/* Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 flex flex-col z-50 shadow-2xl transition-transform duration-350 cubic-bezier(0.16, 1, 0.3, 1) ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between mb-8">
          <Link to="/dashboard" className="text-xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent flex items-center gap-2">
            <span>🅿️</span>
            <span>ParkVision AI</span>
          </Link>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink 
              key={to} 
              to={to} 
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive 
                    ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20" 
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`
              }
            >
              <Icon size={18} /> 
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3 px-3 py-1">
            <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={() => { logout(); nav("/login"); }} 
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 text-sm font-semibold transition"
          >
            <LogOut size={16} /> 
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Layout Content Area */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto transition-all duration-200">
        {children}
      </main>

    </div>
  );
}
