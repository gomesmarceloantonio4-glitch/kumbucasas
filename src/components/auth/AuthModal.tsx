import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  KeyRound, 
  Building2, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Phone
} from 'lucide-react';
import { useAuth, FOUNDER_NAME } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface AuthModalProps {
  onClose: () => void;
  onOpenFullPage?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onOpenFullPage }) => {
  const { 
    signInWithPassword, 
    signUpWithPassword, 
    setSimulatedUser 
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Handle Supabase Email & Password Login
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setErrorMsg('Por favor preencha o seu e-mail e palavra-passe.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await signInWithPassword(cleanEmail, password);
      if (!res.success) {
        setErrorMsg(res.error || 'Credenciais inválidas. Verifique o seu e-mail e palavra-passe.');
      } else {
        setSuccessMsg('Sessão iniciada com sucesso!');
        setTimeout(() => onClose(), 600);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao comunicar com o Supabase.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Supabase Sign-Up
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !fullName.trim()) {
      setErrorMsg('Por favor preencha todos os campos obrigatórios.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('A palavra-passe deve ter no mínimo 6 caracteres.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await signUpWithPassword(email, password, fullName, selectedRole);
      if (!res.success) {
        setErrorMsg(res.error || 'Não foi possível registar a conta no Supabase.');
      } else {
        setSuccessMsg(res.message || 'Conta criada com sucesso no Supabase!');
        setTimeout(() => onClose(), 1000);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao criar conta no Supabase.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Persona Access
  const handleQuickPersona = (role: UserRole, name: string, userEmail?: string) => {
    setSimulatedUser(role, name, userEmail);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl relative p-6 animate-in fade-in zoom-in-95 duration-200 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-900 to-teal-950 text-emerald-400 flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base font-serif">KumbuCasa Angola</h3>
              <p className="text-xs text-zinc-500">Autenticação com Supabase Database</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="p-1 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Iniciar Sessão vs Criar Conta */}
        <div className="grid grid-cols-2 p-1 bg-zinc-100 rounded-2xl">
          <button
            type="button"
            onClick={() => { setActiveTab('signin'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'signin'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Iniciar Sessão
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('signup'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'signup'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Criar Nova Conta
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form: Sign In */}
        {activeTab === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@gmail.com"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Palavra-passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="A sua senha"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              <span>{isLoading ? 'A autenticar no Supabase...' : 'Entrar na Conta'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* Form: Sign Up */
          <form onSubmit={handleSignUp} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Nome Completo *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Seu nome ou empresa"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                E-mail *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@gmail.com"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Palavra-passe (mínimo 6 caracteres) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Criar palavra-passe segura"
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-700 block mb-1">
                Tipo de Perfil
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              >
                <option value="buyer">Comprador / Inquilino</option>
                <option value="seller">Proprietário Particular</option>
                <option value="agent">Agente Imobiliário</option>
                <option value="agency">Imobiliária Credenciada</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
            >
              <span>{isLoading ? 'A registar no Supabase...' : 'Criar Conta no Supabase'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Divider */}
        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
              Perfis de Demonstração
            </span>
          </div>
        </div>

        {/* Non-admin Demo Access */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickPersona('seller', 'Proprietário Particular (Talatona)')}
              className="p-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors flex items-center gap-2 group"
            >
              <UserCheck className="w-4 h-4 text-zinc-600 shrink-0" />
              <div className="truncate">
                <p className="text-xs font-bold text-zinc-800 truncate">Proprietário</p>
                <p className="text-[10px] text-zinc-500 truncate">Publicar e gerir</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickPersona('agent', 'Agente Carlos Kilamba')}
              className="p-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors flex items-center gap-2 group"
            >
              <KeyRound className="w-4 h-4 text-zinc-600 shrink-0" />
              <div className="truncate">
                <p className="text-xs font-bold text-zinc-800 truncate">Agente Imobiliário</p>
                <p className="text-[10px] text-zinc-500 truncate">Carteira de clientes</p>
              </div>
            </button>
          </div>
        </div>

        {/* Dedicated Page Option */}
        {onOpenFullPage && (
          <div className="text-center pt-1 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullPage();
              }}
              className="text-xs text-emerald-800 font-bold hover:underline inline-flex items-center gap-1"
            >
              <span>Abrir página dedicada de login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Footer Note */}
        <p className="text-[10px] text-zinc-400 text-center leading-relaxed">
          Autenticação exclusiva via <strong>Supabase</strong> com encriptação e proteção de dados em conformidade com as normas angolanas.
        </p>

      </div>
    </div>
  );
};
