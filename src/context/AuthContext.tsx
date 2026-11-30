import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { AppUser, UserProfile, UserRole } from '../types';
import { getUserProfile, saveUserProfile } from '../services/propertiesService';
import { ensureValidUuid } from '../services/supabaseService';

export const ADMIN_EMAIL = 'gomesmarceloantonio4@gmail.com';
export const FOUNDER_NAME = 'Marcelo Gomes António';
export const FOUNDER_PHONE = '+244 952 164 306';

const STORAGE_USER_KEY = 'kumbucasa_session_user';
const STORAGE_PROFILE_KEY = 'kumbucasa_session_profile';
const STORAGE_ADMIN_VERIFIED_KEY = 'kumbucasa_admin_verified';
const STORAGE_ACCOUNTS_REGISTRY = 'kumbucasa_registered_accounts';

export interface RegisteredAccount {
  email: string;
  password?: string;
  fullName: string;
  role: UserRole;
  phone?: string;
}

function getLocalAccountsRegistry(): Record<string, RegisteredAccount> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_ACCOUNTS_REGISTRY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveToAccountsRegistry(account: RegisteredAccount) {
  if (typeof window === 'undefined') return;
  try {
    const reg = getLocalAccountsRegistry();
    reg[account.email.toLowerCase()] = account;
    localStorage.setItem(STORAGE_ACCOUNTS_REGISTRY, JSON.stringify(reg));
  } catch (e) {
    console.warn('Error saving to account registry:', e);
  }
}

interface AuthContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithPassword: (email: string, password: string, fullName: string, role?: UserRole) => Promise<{ success: boolean; error?: string; message?: string }>;
  signInDirect: (email: string, fullName?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfileData: (data: Partial<UserProfile>) => Promise<void>;
  setSimulatedUser: (role: UserRole, customName?: string, customEmail?: string) => void;
  isSimulated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const [passwordVerified, setPasswordVerified] = useState<boolean>(false);

  const establishVerifiedSession = async (
    email: string,
    fullName?: string,
    role?: UserRole,
    explicitUid?: string,
    photoURL?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const isUserAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
      const finalRole: UserRole = isUserAdmin ? 'admin' : (role === 'admin' ? 'buyer' : (role || 'buyer'));
      const finalName = isUserAdmin
        ? `${FOUNDER_NAME} (Fundador & Proprietário)`
        : (fullName?.trim() || (finalRole === 'seller' ? 'Proprietário Particular' : finalRole === 'agent' ? 'Agente Imobiliário' : 'Comprador Registado'));

      const userUuid = explicitUid || ensureValidUuid(cleanEmail);

      const appUser: AppUser = {
        uid: userUuid,
        email: cleanEmail,
        displayName: finalName,
        photoURL: photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${finalRole}`
      };

      const existingProf = await getUserProfile(userUuid);
      const prof: UserProfile = existingProf
        ? {
            ...existingProf,
            uid: userUuid,
            email: cleanEmail,
            displayName: existingProf.displayName || finalName,
            role: isUserAdmin ? 'admin' : (existingProf.role === 'admin' ? 'buyer' : existingProf.role),
            phoneNumber: existingProf.phoneNumber || (isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306'),
            whatsappNumber: existingProf.whatsappNumber || (isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306'),
          }
        : {
            uid: userUuid,
            email: cleanEmail,
            displayName: finalName,
            role: finalRole,
            photoURL: appUser.photoURL,
            phoneNumber: isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306',
            whatsappNumber: isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306',
            agencyName: finalRole === 'agency' ? 'Imobiliária Talatona Prestige' : undefined,
            createdAt: new Date().toISOString()
          };

      await saveUserProfile(prof);

      setUser(appUser);
      setProfile(prof);
      setIsSimulated(false);
      setPasswordVerified(true);

      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(appUser));
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(prof));
        if (isUserAdmin) {
          localStorage.setItem(STORAGE_ADMIN_VERIFIED_KEY, 'true');
        } else {
          localStorage.removeItem(STORAGE_ADMIN_VERIFIED_KEY);
        }
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || String(err) };
    }
  };

  // Restore session from Supabase Auth and verified localStorage cache on mount
  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        // 1. Check active Supabase Auth session (verified by Supabase)
        const { data } = await supabase.auth.getSession();
        const sessionUser = data?.session?.user;

        if (sessionUser && mounted) {
          const isUserAdmin = sessionUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
          const appUser: AppUser = {
            uid: sessionUser.id,
            email: sessionUser.email || '',
            displayName: sessionUser.user_metadata?.full_name || (isUserAdmin ? FOUNDER_NAME : 'Utilizador KumbuCasa'),
            photoURL: sessionUser.user_metadata?.avatar_url
          };

          let prof = await getUserProfile(sessionUser.id);
          if (!prof) {
            prof = {
              uid: sessionUser.id,
              email: sessionUser.email || '',
              displayName: isUserAdmin ? FOUNDER_NAME : (appUser.displayName || 'Utilizador KumbuCasa'),
              photoURL: appUser.photoURL,
              role: isUserAdmin ? 'admin' : ((sessionUser.user_metadata?.role as UserRole) || 'buyer'),
              phoneNumber: isUserAdmin ? FOUNDER_PHONE : (sessionUser.user_metadata?.phone || '+244 952 164 306'),
              whatsappNumber: isUserAdmin ? FOUNDER_PHONE : (sessionUser.user_metadata?.whatsapp || '+244 952 164 306'),
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(prof);
          } else if (isUserAdmin && prof.role !== 'admin') {
            prof.role = 'admin';
            prof.displayName = prof.displayName || FOUNDER_NAME;
            prof.phoneNumber = prof.phoneNumber || FOUNDER_PHONE;
            prof.whatsappNumber = prof.whatsappNumber || FOUNDER_PHONE;
            await saveUserProfile(prof);
          }

          setUser(appUser);
          setProfile(prof);
          setPasswordVerified(true);
          if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(appUser));
            localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(prof));
            if (isUserAdmin) {
              localStorage.setItem(STORAGE_ADMIN_VERIFIED_KEY, 'true');
            }
          }
          setLoading(false);
          return;
        }

        // 2. If no Supabase Auth session, check persisted local session cache
        if (typeof window !== 'undefined') {
          const cachedUserStr = localStorage.getItem(STORAGE_USER_KEY);
          const cachedProfStr = localStorage.getItem(STORAGE_PROFILE_KEY);
          const adminVerifiedFlag = localStorage.getItem(STORAGE_ADMIN_VERIFIED_KEY) === 'true';

          if (cachedUserStr && cachedProfStr && mounted) {
            const cachedUser: AppUser = JSON.parse(cachedUserStr);
            const cachedProf: UserProfile = JSON.parse(cachedProfStr);
            const isCachedAdmin =
              cachedProf.role === 'admin' ||
              cachedUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

            // Never restore an unverified cached admin session without password verification
            if (isCachedAdmin && !adminVerifiedFlag) {
              localStorage.removeItem(STORAGE_USER_KEY);
              localStorage.removeItem(STORAGE_PROFILE_KEY);
              localStorage.removeItem(STORAGE_ADMIN_VERIFIED_KEY);
              setLoading(false);
              return;
            }

            setUser(cachedUser);
            setProfile(cachedProf);
            setPasswordVerified(adminVerifiedFlag || !isCachedAdmin);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn('Supabase Auth init notice:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initializeAuth();

    // 3. Listen to Supabase Auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        const sessionUser = session?.user;
        if (sessionUser) {
          const isUserAdmin = sessionUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
          const appUser: AppUser = {
            uid: sessionUser.id,
            email: sessionUser.email || '',
            displayName: sessionUser.user_metadata?.full_name || (isUserAdmin ? FOUNDER_NAME : 'Utilizador KumbuCasa'),
            photoURL: sessionUser.user_metadata?.avatar_url
          };

          let prof = await getUserProfile(sessionUser.id);
          if (!prof) {
            prof = {
              uid: sessionUser.id,
              email: sessionUser.email || '',
              displayName: isUserAdmin ? FOUNDER_NAME : (appUser.displayName || 'Utilizador KumbuCasa'),
              photoURL: appUser.photoURL,
              role: isUserAdmin ? 'admin' : ((sessionUser.user_metadata?.role as UserRole) || 'buyer'),
              phoneNumber: isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306',
              whatsappNumber: isUserAdmin ? FOUNDER_PHONE : '+244 952 164 306',
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(prof);
          }

          setUser(appUser);
          setProfile(prof);
          setIsSimulated(false);
          setPasswordVerified(true);
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(appUser));
          localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(prof));
          if (isUserAdmin) {
            localStorage.setItem(STORAGE_ADMIN_VERIFIED_KEY, 'true');
          }
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setIsSimulated(false);
        setPasswordVerified(false);
        localStorage.removeItem(STORAGE_USER_KEY);
        localStorage.removeItem(STORAGE_PROFILE_KEY);
        localStorage.removeItem(STORAGE_ADMIN_VERIFIED_KEY);
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Supabase Email & Password Login (requires valid email AND password for all accounts, including admin)
  const signInWithPassword = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { success: false, error: 'Introduza o e-mail e a palavra-passe.' };
      }

      const isUserAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();

      // 1. Attempt Supabase Auth password verification
      let sbError: any = null;
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (!error && data.user) {
          const fullName = data.user.user_metadata?.full_name || (isUserAdmin ? FOUNDER_NAME : 'Utilizador KumbuCasa');
          const role = isUserAdmin ? 'admin' : ((data.user.user_metadata?.role as UserRole) || 'buyer');
          return await establishVerifiedSession(cleanEmail, fullName, role, data.user.id, data.user.user_metadata?.avatar_url);
        }
        sbError = error;
      } catch (e) {
        sbError = e;
      }

      // 2. Local verified password fallback (only when password strictly matches registered password)
      const registry = getLocalAccountsRegistry();
      const localAccount = registry[cleanEmail];
      if (localAccount && localAccount.password) {
        if (localAccount.password !== password) {
          return { success: false, error: 'Palavra-passe incorrecta. Verifique a senha introduzida.' };
        }
        return await establishVerifiedSession(
          cleanEmail,
          localAccount.fullName,
          isUserAdmin ? 'admin' : localAccount.role
        );
      }

      const msg = sbError?.message?.toLowerCase().includes('invalid login credentials')
        ? 'E-mail ou palavra-passe inválidos. Verifique os dados introduzidos.'
        : (sbError?.message || 'Não foi possível autenticar o utilizador.');

      return { success: false, error: msg };
    } catch (err: any) {
      return { success: false, error: err?.message || String(err) };
    }
  };

  // Supabase Email & Password Sign-Up
  const signUpWithPassword = async (
    email: string,
    password: string,
    fullName: string,
    role: UserRole = 'buyer'
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const isUserAdmin = cleanEmail === ADMIN_EMAIL.toLowerCase();
      const finalRole: UserRole = isUserAdmin ? 'admin' : (role === 'admin' ? 'buyer' : role);
      const finalName = isUserAdmin ? FOUNDER_NAME : fullName.trim();

      if (!cleanEmail || !password || !finalName) {
        return { success: false, error: 'Por favor preencha todos os campos obrigatórios.' };
      }

      // Try Supabase Auth signUp
      let suData: any = null;
      let suError: any = null;

      try {
        const res = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: finalName,
              role: finalRole
            }
          }
        });
        suData = res.data;
        suError = res.error;
      } catch (e: any) {
        suError = e;
      }

      const alreadyExists =
        Boolean(suError?.message?.toLowerCase().includes('already')) ||
        Boolean(suData?.user && Array.isArray(suData.user.identities) && suData.user.identities.length === 0);

      if (alreadyExists) {
        return {
          success: false,
          error: 'Este e-mail já possui uma conta registada. Utilize a aba "Entrar" com a sua palavra-passe.'
        };
      }

      // Guard: if email is ADMIN_EMAIL and Supabase didn't create a real user, check local registry
      if (isUserAdmin && !suData?.user) {
        const existingLocal = getLocalAccountsRegistry()[cleanEmail];
        if (existingLocal) {
          return {
            success: false,
            error: 'A conta de administrador já está registada. Utilize a aba "Entrar" com a sua palavra-passe.'
          };
        }
      }

      // Save to persistent registry only after passing duplicate checks
      saveToAccountsRegistry({
        email: cleanEmail,
        password,
        fullName: finalName,
        role: finalRole,
        phone: '+244 952 164 306'
      });

      const uid = suData?.user?.id || ensureValidUuid(cleanEmail);
      const sessionRes = await establishVerifiedSession(cleanEmail, finalName, finalRole, uid);
      if (!sessionRes.success) {
        return { success: false, error: sessionRes.error || 'Erro ao criar sessão.' };
      }

      return {
        success: true,
        message: isUserAdmin
          ? 'Conta de administrador registada e sessão iniciada com sucesso!'
          : 'Conta registada e sessão iniciada com sucesso!'
      };
    } catch (err: any) {
      return { success: false, error: err?.message || String(err) };
    }
  };

  // Direct Seamless Access (strictly for non-admin accounts only)
  const signInDirect = async (email: string, fullName?: string, role?: UserRole): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === ADMIN_EMAIL.toLowerCase() || role === 'admin') {
      return {
        success: false,
        error: 'O acesso ao painel administrativo requer e-mail e palavra-passe válidos.'
      };
    }
    return await establishVerifiedSession(cleanEmail, fullName, role || 'buyer');
  };

  // Disabled passwordless admin alias
  const signInWithGoogle = async (): Promise<void> => {
    console.warn('Passwordless admin sign-in is disabled.');
  };

  // Sign out
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase sign out note:', e);
    } finally {
      setUser(null);
      setProfile(null);
      setIsSimulated(false);
      setPasswordVerified(false);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_USER_KEY);
        localStorage.removeItem(STORAGE_PROFILE_KEY);
        localStorage.removeItem(STORAGE_ADMIN_VERIFIED_KEY);
      }
    }
  };

  // Update profile
  const updateProfileData = async (data: Partial<UserProfile>) => {
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      ...data,
      role: profile.role, // Prevent self-escalation via profile edit
      updatedAt: new Date().toISOString()
    };
    setProfile(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(updated));
    }
    await saveUserProfile(updated);
  };

  // Simulation persona (never grants admin privileges)
  const setSimulatedUser = (role: UserRole, customName?: string, customEmail?: string) => {
    const safeRole: UserRole = role === 'admin' ? 'buyer' : role;
    setIsSimulated(true);
    setPasswordVerified(false);

    const mockEmail =
      customEmail && customEmail.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
        ? customEmail
        : `${safeRole}.angola@kumbucasa.ao`;
    const mockUid = `sim-${safeRole}-${Date.now().toString(36)}`;

    const mockProfile: UserProfile = {
      uid: mockUid,
      email: mockEmail,
      displayName: customName || (
        safeRole === 'seller' ? 'Proprietário Particular (Luanda)' :
        safeRole === 'agent' ? 'Agente Carlos Kilamba' :
        safeRole === 'agency' ? 'Imobiliária Talatona Prestige' : 'Comprador Registado'
      ),
      role: safeRole,
      photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${safeRole}`,
      phoneNumber: '+244 952 164 306',
      whatsappNumber: '+244 952 164 306',
      agencyName: safeRole === 'agency' ? 'Talatona Prestige Real Estate' : undefined,
      createdAt: new Date().toISOString()
    };

    setProfile(mockProfile);
    setUser({
      uid: mockUid,
      email: mockEmail,
      displayName: mockProfile.displayName,
      photoURL: mockProfile.photoURL
    });

    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_ADMIN_VERIFIED_KEY);
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify({
        uid: mockUid,
        email: mockEmail,
        displayName: mockProfile.displayName
      }));
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(mockProfile));
    }
  };

  const isAdmin = Boolean(
    !isSimulated &&
    passwordVerified &&
    user &&
    profile?.role === 'admin' &&
    user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        signInWithPassword,
        signUpWithPassword,
        signInDirect,
        signInWithGoogle,
        signOut,
        updateProfileData,
        setSimulatedUser,
        isSimulated
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
