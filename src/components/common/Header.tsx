import React, { useState } from 'react';
import { 
  Building2, 
  Heart, 
  PlusCircle, 
  User, 
  Menu, 
  X, 
  ShieldCheck, 
  LogOut, 
  Home, 
  LayoutDashboard, 
  ChevronDown,
  Phone
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  onOpenPublish: () => void;
  onOpenAuth: () => void;
  onOpenDashboard: (tab?: string) => void;
  onOpenAdmin: () => void;
  onSelectBusinessType: (type: 'all' | 'venda' | 'arrendamento') => void;
  onSelectProvince: (prov: string) => void;
  onScrollToSection: (sectionId: string) => void;
  favoritesCount: number;
  onOpenFavorites: () => void;
  currentView: 'home' | 'search' | 'dashboard' | 'admin' | 'login';
  setCurrentView: (view: 'home' | 'search' | 'dashboard' | 'admin' | 'login') => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenPublish,
  onOpenAuth,
  onOpenDashboard,
  onOpenAdmin,
  onSelectBusinessType,
  onSelectProvince,
  onScrollToSection,
  favoritesCount,
  onOpenFavorites,
  currentView,
  setCurrentView
}) => {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-900/10 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            onClick={() => {
              setCurrentView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-900 to-teal-950 flex items-center justify-center text-emerald-400 shadow-md shadow-emerald-950/20 group-hover:scale-105 transition-transform duration-200">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-emerald-950 flex items-center gap-1 font-serif">
                Kumbu<span className="text-emerald-600 font-sans font-bold">Casa</span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded-sm ml-1">
                  AO
                </span>
              </span>
              <span className="text-[11px] font-medium text-emerald-900/60 -mt-1 tracking-wider uppercase">
                Imobiliário em Angola
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <button
              onClick={() => {
                setCurrentView('search');
                onSelectBusinessType('venda');
              }}
              className="px-3.5 py-2 text-sm font-semibold text-zinc-700 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-lg transition-colors"
            >
              Comprar
            </button>
            <button
              onClick={() => {
                setCurrentView('search');
                onSelectBusinessType('arrendamento');
              }}
              className="px-3.5 py-2 text-sm font-semibold text-zinc-700 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-lg transition-colors"
            >
              Arrendar
            </button>
            <button
              onClick={() => {
                setCurrentView('search');
                onSelectProvince('Luanda');
              }}
              className="px-3.5 py-2 text-sm font-semibold text-zinc-700 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-lg transition-colors"
            >
              Luanda
            </button>
            <button
              onClick={() => {
                setCurrentView('home');
                setTimeout(() => onScrollToSection('como-funciona'), 100);
              }}
              className="px-3.5 py-2 text-sm font-semibold text-zinc-700 hover:text-emerald-800 hover:bg-emerald-50/70 rounded-lg transition-colors"
            >
              Como Funciona
            </button>

            {isAdmin && (
              <button
                onClick={onOpenAdmin}
                className="px-3.5 py-2 text-sm font-bold text-emerald-800 bg-emerald-100/70 hover:bg-emerald-200/80 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Painel Admin
              </button>
            )}
          </nav>

          {/* Action CTAs & Auth */}
          <div className="hidden md:flex items-center gap-3">
            {/* Support Hotline */}
            <a
              href="https://wa.me/244952164306"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 text-emerald-900 border border-emerald-200/80 text-xs font-bold transition-colors"
              title="Linha de Apoio Directa no WhatsApp"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-700" />
              <span>Apoio: 952 164 306</span>
            </a>

            {/* Favorites Icon */}
            <button
              onClick={onOpenFavorites}
              className="relative p-2.5 text-zinc-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
              title="Meus Favoritos"
            >
              <Heart className="w-5 h-5" />
              {favoritesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 text-[10px] font-bold bg-emerald-600 text-white rounded-full flex items-center justify-center animate-pulse">
                  {favoritesCount}
                </span>
              )}
            </button>

            {/* Publicar Imóvel CTA */}
            <button
              onClick={onOpenPublish}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm shadow-md shadow-emerald-900/15 hover:shadow-lg transition-all transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-emerald-300" />
              <span>Publicar Imóvel</span>
            </button>

            {/* Auth Button or User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-zinc-200 hover:border-emerald-700/30 hover:bg-zinc-50 transition-all text-left"
                >
                  {profile?.photoURL ? (
                    <img 
                      src={profile.photoURL} 
                      alt={profile.displayName} 
                      className="w-8 h-8 rounded-lg object-cover ring-2 ring-emerald-600/20"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-xs">
                      {profile?.displayName?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-zinc-900 line-clamp-1 max-w-[110px]">
                      {profile?.displayName || 'Minha Conta'}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-medium capitalize">
                      {profile?.role === 'admin' ? 'Administrador' : profile?.role === 'agent' ? 'Agente' : 'Utilizador'}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                {/* Dropdown */}
                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-zinc-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-zinc-100">
                      <p className="text-xs font-semibold text-zinc-900">{profile?.displayName}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{profile?.email}</p>
                    </div>

                    <button
                      onClick={() => onOpenDashboard('properties')}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-emerald-50 hover:text-emerald-900 text-left"
                    >
                      <Home className="w-4 h-4 text-emerald-700" />
                      Meus Imóveis
                    </button>

                    <button
                      onClick={() => onOpenDashboard('favorites')}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-emerald-50 hover:text-emerald-900 text-left"
                    >
                      <Heart className="w-4 h-4 text-rose-500" />
                      Imóveis Favoritos ({favoritesCount})
                    </button>

                    <button
                      onClick={() => onOpenDashboard('profile')}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-emerald-50 hover:text-emerald-900 text-left"
                    >
                      <User className="w-4 h-4 text-zinc-500" />
                      Meu Perfil & Contactos
                    </button>

                    {isAdmin && (
                      <button
                        onClick={onOpenAdmin}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-emerald-800 bg-emerald-50/80 hover:bg-emerald-100 text-left border-y border-emerald-100/50"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        Painel de Moderação
                      </button>
                    )}

                    <div className="my-1 border-t border-zinc-100"></div>

                    <button
                      onClick={() => signOut()}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Terminar Sessão
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => {
                  setCurrentView('login');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm font-bold ${
                  currentView === 'login'
                    ? 'bg-emerald-900 text-white border-emerald-950 shadow-sm'
                    : 'border-emerald-900/20 hover:border-emerald-800 text-emerald-950 hover:bg-emerald-50/50'
                }`}
              >
                <User className="w-4 h-4 text-emerald-700" />
                <span>Entrar / Registar</span>
              </button>
            )}
          </div>

          {/* Mobile burger toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenFavorites}
              className="relative p-2 text-zinc-700 hover:text-emerald-800"
            >
              <Heart className="w-5 h-5" />
              {favoritesCount > 0 && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 text-[9px] font-bold bg-emerald-600 text-white rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-800 hover:text-emerald-800 focus:outline-hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2 pb-2">
            <button
              onClick={() => {
                setCurrentView('search');
                onSelectBusinessType('venda');
                setMobileMenuOpen(false);
              }}
              className="py-2.5 px-3 bg-zinc-50 hover:bg-emerald-50 rounded-xl text-center text-sm font-semibold text-zinc-800"
            >
              Comprar Imóvel
            </button>
            <button
              onClick={() => {
                setCurrentView('search');
                onSelectBusinessType('arrendamento');
                setMobileMenuOpen(false);
              }}
              className="py-2.5 px-3 bg-zinc-50 hover:bg-emerald-50 rounded-xl text-center text-sm font-semibold text-zinc-800"
            >
              Arrendar Casa
            </button>
          </div>

          <button
            onClick={() => {
              setCurrentView('search');
              onSelectProvince('Luanda');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2 px-3 text-sm font-medium text-zinc-700 hover:text-emerald-800"
          >
            Imóveis em Luanda
          </button>

          <button
            onClick={() => {
              setCurrentView('home');
              setMobileMenuOpen(false);
              setTimeout(() => onScrollToSection('como-funciona'), 100);
            }}
            className="w-full text-left py-2 px-3 text-sm font-medium text-zinc-700 hover:text-emerald-800"
          >
            Como Funciona o KumbuCasa
          </button>

          <a
            href="https://wa.me/244952164306"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-xl font-bold text-xs"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-700" />
            <span>Apoio & WhatsApp: 952 164 306</span>
          </a>

          <button
            onClick={() => {
              onOpenPublish();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md"
          >
            <PlusCircle className="w-4 h-4 text-emerald-300" />
            Publicar Imóvel Grátis
          </button>

          {user ? (
            <div className="pt-2 border-t border-zinc-100 space-y-1">
              <div className="px-3 py-1">
                <span className="text-xs font-bold text-zinc-900 block">{profile?.displayName}</span>
                <span className="text-[11px] text-zinc-500">{profile?.email}</span>
              </div>
              <button
                onClick={() => {
                  onOpenDashboard('properties');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg flex items-center gap-2"
              >
                <Home className="w-4 h-4 text-emerald-700" />
                Meus Imóveis
              </button>
              <button
                onClick={() => {
                  onOpenDashboard('favorites');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg flex items-center gap-2"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                Favoritos ({favoritesCount})
              </button>
              {isAdmin && (
                <button
                  onClick={() => {
                    onOpenAdmin();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-left py-2 px-3 text-sm font-bold text-emerald-800 bg-emerald-50 rounded-lg flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Painel Administrativo
                </button>
              )}
              <button
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2 px-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Terminar Sessão
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setCurrentView('login');
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-sm text-center shadow-xs"
            >
              Entrar ou Criar Conta
            </button>
          )}
        </div>
      )}
    </header>
  );
};
