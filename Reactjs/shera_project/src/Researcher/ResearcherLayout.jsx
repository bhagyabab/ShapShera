import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FlaskConical,
  Eye,
  GitCompare,
  FileText,
  Database,
  Menu,
  X,
  LogOut,
  CloudCog
} from "lucide-react";

const ResearcherLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Get researcher info from sessionStorage (set during login)
  const user = JSON.parse(sessionStorage.getItem("user")) || {
    fullName: "Researcher",
    email: "researcher@shera.ai"
  };

const menuItems = [
  { label: "Dashboard", path: "/researcher/dashboard", icon: LayoutDashboard },
  { label: "Advanced Prediction", path: "/researcher/predict", icon: FlaskConical },
  { label: "SHAP Explorer", path: "/researcher/shap-explorer", icon: Eye },
  { label: "Dataset & Models", path: "/researcher/datasets-models", icon: Database },
  { label: "Report Generation", path: "/researcher/reports", icon: FileText }
];

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-black text-white">

      {/* ===================== TOP NAVBAR ===================== */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg border-b border-blue-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* LOGO */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/researcher/dashboard")}
          >
            <CloudCog className="w-9 h-9 text-blue-400" />
            <div>
              <h1 className="text-xl font-extrabold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                SHERA Researcher
              </h1>
              <p className="text-xs text-slate-400">ML Research Portal</p>
            </div>
          </div>

          {/* ================= DESKTOP MENU ================= */}
          <div className="hidden md:flex items-center gap-8">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`relative flex items-center gap-2 font-semibold transition
                    ${active
                      ? "text-blue-400"
                      : "text-slate-300 hover:text-blue-400"}`}
                >
                  <Icon size={18} />
                  {item.label}

                  {active && (
                    <span className="absolute -bottom-[22px] left-0 right-0 h-[2px] bg-blue-400 shadow-[0_0_10px_#60a5fa]" />
                  )}
                </button>
              );
            })}

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              className="ml-4 px-5 py-2 rounded-lg border border-red-500/40 bg-red-500/20 text-red-400 font-bold hover:bg-red-500/40 transition"
            >
              Logout
            </button>
          </div>

          {/* ================= MOBILE MENU BUTTON ================= */}
          <button
            className="md:hidden text-blue-400"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* ================= MOBILE MENU ================= */}
        {mobileOpen && (
          <div className="md:hidden bg-black/90 border-t border-blue-500/20 px-6 py-4 space-y-3">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition
                    ${active
                      ? "bg-blue-500/10 text-blue-400 border-l-4 border-blue-400"
                      : "text-slate-300 hover:text-blue-400"}`}
                >
                  <Icon size={18} />
                  {item.label}
                </button>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </nav>

      {/* ===================== PAGE CONTENT ===================== */}
      <main className="pt-24 px-6 max-w-7xl mx-auto pb-12">
        <Outlet />
      </main>
    </div>
  );
};

export default ResearcherLayout;