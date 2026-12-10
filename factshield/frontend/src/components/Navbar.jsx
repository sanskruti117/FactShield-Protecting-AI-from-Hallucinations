import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  CheckCircle2,
  History,
  BarChart3,
  Info,
  LogOut,
  Menu,
  X,
  User,
  Sparkles,
  ChevronRight,
  Cpu,
  Home as HomeIcon,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ isAuthPage = false }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();

  const navItems = [
    { name: 'Overview', path: '/', icon: HomeIcon, desc: 'Platform & Pipeline' },
    { name: 'Verify Response', path: '/verify', icon: ShieldCheck, desc: 'Audit AI Outputs' },
    { name: 'Audit History', path: '/history', icon: History, desc: 'Past Verifications' },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, desc: 'Metrics & Charts' },
    { name: 'Architecture', path: '/about', icon: Info, desc: 'Tech Stack & Docs' },
  ];

  const pageMeta = {
    '/': { title: 'Platform Overview', subtitle: 'AI Hallucination Detection & Verification Suite' },
    '/verify': { title: 'Verification Studio', subtitle: 'Hybrid RAG + RoBERTa-MNLI Audit Engine' },
    '/history': { title: 'Verification History', subtitle: 'Persisted Audit Archive & Evidence Logs' },
    '/analytics': { title: 'Analytics & Metrics', subtitle: 'Verification Performance & Source Breakdown' },
    '/about': { title: 'System Architecture', subtitle: 'Pipeline Design & Research Specification' },
  };

  const currentMeta = pageMeta[location.pathname] || pageMeta['/'];
  const isActive = (path) => location.pathname === path;

  if (isAuthPage) {
    return (
      <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-slate-800/70 bg-navy-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow-sm group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white stroke-[2.4]" />
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="font-display font-extrabold text-lg tracking-tight text-white">FACT</span>
                <span className="font-display font-extrabold text-lg tracking-tight text-blue-400">SHIELD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-widest uppercase -mt-1">AI Verification</p>
            </div>
          </Link>

          <Link
            to="/"
            className="text-xs font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-blue-500/40 transition-all"
          >
            Back to Platform
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* DESKTOP FIXED SIDEBAR */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-40 bg-navy-900/95 border-r border-slate-800/80 backdrop-blur-xl">
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center border-b border-slate-800/80">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-glow-sm ring-1 ring-blue-400/30 group-hover:scale-105 transition-transform duration-200">
              <Shield className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="font-display font-extrabold text-lg tracking-tight text-white">FACT</span>
                <span className="font-display font-extrabold text-lg tracking-tight text-blue-400">SHIELD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase -mt-0.5">
                Verification Suite
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          <div>
            <p className="px-3 mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Workspace Navigation
            </p>
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-r from-blue-600/25 via-blue-600/15 to-transparent text-white border border-blue-500/35 shadow-glow-sm'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-navy-800/70 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                          active
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-navy-800/90 text-slate-400 group-hover:text-blue-400 group-hover:bg-navy-700/80'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block leading-tight font-semibold text-[13px]">{item.name}</span>
                        <span className="block text-[10px] text-slate-500 group-hover:text-slate-400">
                          {item.desc}
                        </span>
                      </div>
                    </div>
                    {active && <ChevronRight className="w-4 h-4 text-blue-400" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Pipeline Engine Status Card */}
          <div className="px-1">
            <div className="rounded-2xl bg-gradient-to-br from-navy-800/90 to-navy-950 border border-slate-800/90 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Verification Engine</span>
                </span>
                <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Ready</span>
                </span>
              </div>
              <div className="space-y-1.5 text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Retrieval</span>
                  <span className="font-mono text-slate-200">BM25 + FAISS</span>
                </div>
                <div className="flex justify-between">
                  <span>Entailment</span>
                  <span className="font-mono text-slate-200">RoBERTa-MNLI</span>
                </div>
                <div className="flex justify-between">
                  <span>Quality Check</span>
                  <span className="font-mono text-blue-300">Rel + Comp</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* User Profile / Auth Footer */}
        <div className="p-3.5 border-t border-slate-800/80 bg-navy-950/60">
          {isAuthenticated ? (
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-navy-800/70 border border-slate-800">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-sky-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                  {(user?.name || user?.email || 'R').charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-100 truncate">{user?.name || 'Researcher'}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email || 'demo@factshield.ai'}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-semibold text-slate-300 bg-navy-800 hover:bg-navy-700 border border-slate-700 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* TOP NAVIGATION BAR */}
      <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 border-b border-slate-800/80 bg-navy-950/85 backdrop-blur-xl">
        <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Mobile Brand + Toggle / Desktop Context Title */}
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -ml-1 text-slate-300 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex lg:hidden items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white stroke-[2.5]" />
              </div>
              <span className="font-display font-extrabold text-base text-white">
                FACT<span className="text-blue-400">SHIELD</span>
              </span>
            </Link>

            <div className="hidden lg:flex items-center space-x-3 min-w-0">
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <span className="font-semibold text-blue-400">FactShield</span>
                <span>/</span>
                <span className="font-semibold text-slate-200">{currentMeta.title}</span>
              </div>
              <span className="hidden xl:inline-block text-slate-700">|</span>
              <span className="hidden xl:inline-block text-xs text-slate-400 truncate">
                {currentMeta.subtitle}
              </span>
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center space-x-3">
            {location.pathname !== '/verify' && (
              <Link
                to="/verify"
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-glow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Verify Response</span>
                <span className="sm:hidden">Verify</span>
              </Link>
            )}

            {isAuthenticated ? (
              <div className="hidden sm:flex lg:hidden items-center space-x-2 text-xs text-slate-300 bg-navy-900 px-3 py-1.5 rounded-full border border-slate-800">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-medium">{user?.name || user?.email}</span>
              </div>
            ) : (
              <div className="hidden sm:flex lg:hidden items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Register
                </Link>
              </div>
            )}

            <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-navy-900 border border-slate-800 text-[11px] font-medium text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>RAG + NLI Active</span>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OVER NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-navy-900 border-r border-slate-800 h-full flex flex-col justify-between p-4 shadow-2xl z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2.5"
                >
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <span className="font-display font-extrabold text-base text-white">
                      FACT<span className="text-blue-400">SHIELD</span>
                    </span>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Verification Suite</p>
                  </div>
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-600/20 text-blue-300 border border-blue-500/35'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
                      <div>
                        <span className="block font-semibold">{item.name}</span>
                        <span className="block text-[10px] text-slate-500">{item.desc}</span>
                      </div>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-800">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2.5 px-3 py-2 rounded-xl bg-navy-800/80 border border-slate-800">
                    <User className="w-4 h-4 text-blue-400" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{user?.name || 'Researcher'}</p>
                      <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-xs font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-3 py-2 text-xs font-semibold text-slate-200 bg-navy-800 rounded-xl border border-slate-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-xl"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
