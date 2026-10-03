import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, PlusCircle, ListFilter, User, Home, LogOut } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAuth } from "./AuthProvider";
import { auth, signOut } from "@/src/lib/firebase";
import { MeshGradient } from "@paper-design/shaders-react";
import { useWebGLSupport } from "@/src/lib/webgl";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const hasWebGL = useWebGLSupport();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const navItems = [
    { name: "Home", path: "/", icon: Home },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Submit Review", path: "/submit", icon: PlusCircle },
    { name: "All Reviews", path: "/reviews", icon: ListFilter },
    { name: "My Profile", path: "/profile", icon: User },
  ];

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFAFC] text-slate-900 selection:bg-brand-100 selection:text-brand-900">
      {/* Sidebar */}
      <aside className={cn(
        "w-full md:w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200/80 md:h-screen sticky top-0 z-50 flex flex-col transition-all duration-300 shadow-[2px_0_16px_rgba(0,0,0,0.02)]",
        isMobileMenuOpen ? "h-screen" : "h-auto md:h-screen"
      )}>
        <div className="p-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-brand-600/30 group-hover:scale-105 transition-transform">
              <span className="text-xl font-bold">F</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight text-slate-900">FlipSense</span>
              <span className="text-[10px] font-semibold text-brand-600 tracking-wider uppercase">Sentiment Hub</span>
            </div>
          </Link>

          {/* Mobile Toggle */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            )}
          </button>
        </div>

        <div className={cn(
          "flex-1 flex flex-col overflow-hidden transition-all duration-300",
          isMobileMenuOpen ? "opacity-100 max-h-screen" : "opacity-0 max-h-0 md:opacity-100 md:max-h-screen"
        )}>
          <nav className="px-4 space-y-1.5 flex-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium",
                    isActive 
                      ? "bg-brand-50 text-brand-700 border border-brand-200/80 shadow-2xs font-semibold" 
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                  )}
                >
                  <Icon className={cn(
                    "w-4 h-4 transition-transform group-hover:scale-110", 
                    isActive ? "text-brand-600" : "text-slate-400 group-hover:text-slate-600"
                  )} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-200/80 space-y-3 bg-white/50">
            <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl bg-slate-50/80 border border-slate-200/60">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs shrink-0 shadow-2xs">
                {user?.displayName?.[0] || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate">{user?.displayName || "Student"}</p>
                <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50/80 hover:text-rose-700 transition-all text-xs font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative overflow-x-hidden min-h-screen">
        {/* Modern Humane Light Ambient Background */}
        <div className="fixed inset-0 pointer-events-none z-0">
          {hasWebGL === true ? (
            <MeshGradient
              className="w-full h-full opacity-60"
              colors={["#FFFFFF", "#F8FAFC", "#EEF2FF", "#F1F5F9"]}
              speed={0.2}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#FAFAFC] via-[#F8FAFC] to-[#F1F5F9]" />
          )}
          {/* Subtle soft blur overlay */}
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px]" />
        </div>
        
        <div className="relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
