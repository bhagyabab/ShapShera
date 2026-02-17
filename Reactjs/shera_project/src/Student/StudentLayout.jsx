import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Zap,
  Eye,
  History,
  Menu,
  X,
  LogOut,
  GraduationCap
} from "lucide-react";

const StudentLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = JSON.parse(sessionStorage.getItem("user")) || {
    fullName: "Student",
    email: "student@shera.ai"
  };

  const menuItems = [
    { label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
    { label: "Predict Energy", path: "/student/predict", icon: Zap },
    { label: "SHAP Viewer", path: "/student/shap", icon: Eye },
    { label: "History & Reports", path: "/student/history", icon: History }
  ];

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-black text-white">

      {/* ===================== TOP NAVBAR ===================== */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg border-b border-red-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* LOGO */}
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => navigate("/student/dashboard")}
          >
            <GraduationCap className="w-9 h-9 text-red-400" />
            <div>
              <h1 className="text-xl font-extrabold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
                SHERA Student
              </h1>
              <p className="text-xs text-slate-400">Learning Portal</p>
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
                      ? "text-red-400"
                      : "text-slate-300 hover:text-red-400"}`}
                >
                  <Icon size={18} />
                  {item.label}

                  {active && (
                    <span className="absolute -bottom-[22px] left-0 right-0 h-[2px] bg-red-400 shadow-[0_0_10px_#f87171]" />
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
            className="md:hidden text-red-400"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* ================= MOBILE MENU ================= */}
        {mobileOpen && (
          <div className="md:hidden bg-black/90 border-t border-red-500/20 px-6 py-4 space-y-3">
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
                      ? "bg-red-500/10 text-red-400 border-l-4 border-red-400"
                      : "text-slate-300 hover:text-red-400"}`}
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

export default StudentLayout;