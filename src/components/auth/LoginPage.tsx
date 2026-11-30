import React, { useState } from 'react';
import { 
  Building2, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft, 
  ArrowRight, 
  Phone, 
  MessageCircle, 
  Award, 
  KeyRound, 
  UserCheck, 
  Home,
  Check,
  Zap,
  Droplets,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth, ADMIN_EMAIL, FOUNDER_NAME, FOUNDER_PHONE } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface LoginPageProps {
  onNavigateHome: () => void;
  onLoginSuccess?: (targetView?: 'home' | 'dashboard' | 'admin') => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateHome, onLoginSuccess }) => {
  const { 
    signInWithPassword, 
    signUpWithPassword, 
    setSimulatedUser,
    signOut,
    user,
    profile,
    isAdmin
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Status feedback
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Success redirect helper
  const handleSuccessRedirect = (targetView?: 'home' | 'dashboard' | 'admin') => {
    if (onLoginSuccess) {
      onLoginSuccess(targetView);
    } else {
      onNavigateHome();
    }
  };

  // Sign In submit (requires both email and password, including for admin)
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setErrorMsg('Por favor introduza o seu endereço de e-mail.');
      return;
    }

    if (!password) {
      setErrorMsg('Por favor introduza a sua palavra-passe.');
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
        const isTargetAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
        setSuccessMsg('Sessão iniciada com sucesso! A entrar...');
        setTimeout(() => handleSuccessRedirect(isTargetAdmin ? 'admin' : 'dashboard'), 500);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao comunicar com o servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Up submit
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!fullName.trim() || !cleanEmail || !password) {
      setErrorMsg('Por favor preencha todos os campos obrigatórios.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('A palavra-passe deve conter pelo menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('As palavras-passe introduzidas não coincidem.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await signUpWithPassword(cleanEmail, password, fullName, selectedRole);
      if (!res.success) {
        setErrorMsg(res.error || 'Não foi possível concluir o registo.');
      } else {
        const isTargetAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
        setSuccessMsg(res.message || 'Conta criada com sucesso! A entrar...');
        setTimeout(() => handleSuccessRedirect(isTargetAdmin ? 'admin' : 'dashboard'), 600);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao registar utilizador.');
    } finally {
      setIsLoading(false);
    }
  };

  // 1-Click Persona Access for preview
  const handlePersonaAccess = (role: UserRole, name: string, userEmail?: string) => {
    setSimulatedUser(role, name, userEmail);
    handleSuccessRedirect('dashboard');
  };

  // IF ALREADY LOGGED IN: Show Active Session Screen
  if (user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
        
        {/* Top Back Link */}
        <div className="max-w-md w-full mx-auto mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-emerald-900 bg-white hover:bg-emerald-50/70 border border-zinc-200 px-4 py-2 rounded-xl transition-all shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-700" />
            <span>Voltar à Página Principal</span>
          </button>
        </div>

        <div className="max-w-md w-full mx-auto bg-white rounded-3xl shadow-xl border border-zinc-200/80 p-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
          
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-800 to-teal-800 text-emerald-200 flex items-center justify-center mx-auto shadow-md border border-emerald-500/40">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Sessão Iniciada no KumbuCasa
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-serif text-zinc-900 mt-2">
              {profile?.displayName || user.displayName || 'Utilizador KumbuCasa'}
            </h2>
            <p className="text-xs text-zinc-500 mt-1 font-mono">
              {user.email}
            </p>
            <div className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-900 bg-emerald-100/70 px-3 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>{isAdmin ? 'Fundador & Administrador' : 'Conta Activa'}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleSuccessRedirect('admin')}
                className="w-full py-3.5 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 border border-emerald-600/40 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Abrir Painel de Moderação & Gestão</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSuccessRedirect('dashboard')}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Ver Meus Imóveis e Perfil</span>
            </button>

            <button
              type="button"
              onClick={() => handleSuccessRedirect('home')}
              className="w-full py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Ir para a Página Principal
            </button>

            <div className="pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  setEmail('');
                  setPassword('');
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Terminar Sessão</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Top Bar with Back Link */}
      <div className="max-w-6xl w-full mx-auto mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-emerald-900 bg-white hover:bg-emerald-50/70 border border-zinc-200/80 px-4 py-2 rounded-xl transition-all shadow-2xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-700" />
          <span>Voltar à Página Principal</span>
        </button>

        {/* Live Support WhatsApp Link */}
        <a
          href="https://wa.me/244952164306"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-100/70 hover:bg-emerald-200/80 border border-emerald-300/60 px-3.5 py-1.5 rounded-xl transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
          <span>Apoio WhatsApp: 952 164 306</span>
        </a>
      </div>

      {/* Main Container Card (Split Layout) */}
      <div className="max-w-6xl w-full mx-auto bg-white rounded-3xl shadow-xl border border-zinc-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        {/* Left Column: Brand Story & Real Estate Highlights */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-8 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 space-y-6">
            
            {/* Logo */}
            <div 
              onClick={onNavigateHome}
              className="inline-flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-800 to-teal-800 flex items-center justify-center text-emerald-300 shadow-md border border-emerald-600/30 group-hover:scale-105 transition-transform">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <span className="text-2xl font-black font-serif text-white tracking-tight flex items-center gap-1">
                  Kumbu<span className="text-emerald-400 font-sans font-bold">Casa</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-900/80 px-1.5 py-0.5 rounded-sm ml-1 border border-emerald-700/60">
                    AO
                  </span>
                </span>
                <span className="text-[10px] uppercase font-semibold text-emerald-200/70 tracking-widest block -mt-1">
                  Portal Imobiliário Oficial
                </span>
              </div>
            </div>

            {/* Title & Description */}
            <div className="pt-4 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black font-serif leading-tight">
                Aceda à Maior Rede de Imóveis em Angola
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed font-normal">
                Compre, venda e arrende imóveis com transparência absoluta. Publique anúncios com fotos de alta qualidade e contacto direto via WhatsApp com clientes reais.
              </p>
            </div>

            {/* Highlights List */}
            <div className="pt-2 space-y-3 text-xs text-emerald-100/90">
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-800/80 flex items-center justify-center text-emerald-300 shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Imóveis com IPU e documentação comprovada</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-800/80 flex items-center justify-center text-emerald-300 shrink-0">
                  <Droplets className="w-3 h-3" />
                </div>
                <span>Filtro de infraestruturas (tanque de água e gerador)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-800/80 flex items-center justify-center text-emerald-300 shrink-0">
                  <Zap className="w-3 h-3" />
                </div>
                <span>Contacto direto sem intermediários fictícios</span>
              </div>
            </div>

          </div>

          {/* Founder Quote Card at bottom */}
          <div className="relative z-10 mt-8 pt-6 border-t border-emerald-800/60 bg-emerald-900/50 p-4 rounded-2xl border">
            <div className="flex items-center gap-2 mb-1.5">
              <Award className="w-4 h-4 text-emerald-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Compromisso Oficial
              </span>
            </div>
            <p className="text-[11px] text-emerald-100/80 italic leading-relaxed">
              "Garantimos um ambiente seguro onde cada família e investidor em Luanda e nas províncias pode negociar sem intermediários duvidosos."
            </p>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-bold text-white text-[11px]">{FOUNDER_NAME}</span>
              <span className="text-[10px] text-emerald-300/80 font-medium">Fundador & Proprietário</span>
            </div>
          </div>

        </div>

        {/* Right Column: Supabase Authentication Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
          
          <div>
            {/* Tab Navigation: Iniciar Sessão vs Criar Conta */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black font-serif text-zinc-900">
                  {activeTab === 'signin' ? 'Iniciar Sessão' : 'Criar Nova Conta'}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {activeTab === 'signin' 
                    ? 'Introduza os seus dados para aceder à sua conta KumbuCasa'
                    : 'Registe-se em poucos segundos para publicar e gerir imóveis'
                  }
                </p>
              </div>

              <div className="flex bg-zinc-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setActiveTab('signin'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'signin'
                      ? 'bg-white text-emerald-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('signup'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'signup'
                      ? 'bg-white text-emerald-950 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Registar
                </button>
              </div>
            </div>

            {/* Error & Success Feedback Banners */}
            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2.5 animate-in fade-in duration-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-semibold">{successMsg}</span>
              </div>
            )}

            {/* FORM: INICIAR SESSÃO */}
            {activeTab === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                
                <div>
                  <label className="text-xs font-bold text-zinc-700 block mb-1.5">
                    Endereço de E-mail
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
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-zinc-700">
                      Palavra-passe
                    </label>
                    <button
                      type="button"
                      onClick={() => setErrorMsg('Introduza o e-mail e a palavra-passe da sua conta registada ou crie uma nova conta na aba "Registar".')}
                      className="text-[11px] font-semibold text-emerald-800 hover:underline cursor-pointer"
                    >
                      Ajuda com a senha?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Introduza a sua palavra-passe"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-10 py-2.5 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-800 focus:ring-emerald-700 border-zinc-300"
                    />
                    <span className="text-xs text-zinc-600">Lembrar-me neste navegador</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 mt-2 cursor-pointer"
                >
                  <span>{isLoading ? 'A autenticar...' : 'Entrar na Conta KumbuCasa'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </form>
            ) : (
              /* FORM: CRIAR CONTA */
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
                      placeholder="Ex: João Baptista ou Imobiliária Luanda"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Perfil de Utilizador
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white"
                    >
                      <option value="buyer">Comprador / Inquilino</option>
                      <option value="seller">Proprietário Particular</option>
                      <option value="agent">Agente Imobiliário</option>
                      <option value="agency">Imobiliária Credenciada</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Palavra-passe (mín. 6 caracteres) *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 dígitos"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-700 block mb-1">
                      Confirmar Palavra-passe *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repita a palavra-passe"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-10 pr-3 py-2 text-xs font-medium text-zinc-900 focus:ring-2 focus:ring-emerald-700 focus:bg-white transition-all"
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 mt-3 cursor-pointer"
                >
                  <span>{isLoading ? 'A registar conta...' : 'Registar Conta no KumbuCasa'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

              </form>
            )}

            {/* Acesso Rápido para Demonstração */}
            <div className="mt-8 pt-6 border-t border-zinc-100 space-y-3">
              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">
                Outros Perfis de Demonstração
              </span>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handlePersonaAccess('seller', 'Proprietário Particular', 'proprietario@kumbucasa.ao')}
                  className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4 text-emerald-800 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-zinc-800 truncate">Proprietário</p>
                    <p className="text-[10px] text-zinc-500 truncate">Publicar anúncios</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePersonaAccess('agent', 'Agente Imobiliário Carlos', 'agente@kumbucasa.ao')}
                  className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-left transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-emerald-800 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-bold text-zinc-800 truncate">Agente Imobiliário</p>
                    <p className="text-[10px] text-zinc-500 truncate">Gestão de carteira</p>
                  </div>
                </button>
              </div>
            </div>

          </div>

          {/* Legal and Support Footer */}
          <div className="pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-400 gap-2">
            <span>© {new Date().getFullYear()} KumbuCasa Angola • Fundador: {FOUNDER_NAME}</span>
            <div className="flex items-center gap-3">
              <a href="tel:+244952164306" className="text-emerald-800 hover:underline font-semibold">
                Tel: 952 164 306
              </a>
              <span>•</span>
              <a href="https://wa.me/244952164306" target="_blank" rel="noopener noreferrer" className="text-emerald-800 hover:underline font-semibold">
                WhatsApp
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
