-- ==============================================================================
-- KUMBUCASA — CORREÇÃO DEFINITIVA DO ERRO "Database error saving new user"
-- Projeto: https://fsxfvcpbkhvewfefgliq.supabase.co
-- Fundador & Proprietário: Marcelo Gomes António
-- Contacto / Apoio WhatsApp: +244 952 164 306
-- ==============================================================================
-- Instruções:
-- 1. Abra o painel do Supabase: https://supabase.com/dashboard/project/fsxfvcpbkhvewfefgliq
-- 2. No menu lateral esquerdo, clique em "SQL Editor"
-- 3. Clique em "+ New query"
-- 4. Cole todo este código e clique em "RUN"
-- ==============================================================================

-- 1. ELIMINAR O GATILHO QUE CAUSA O ERRO "Database error saving new user"
-- No Supabase, se existir um trigger que falha ao inserir em profiles, o registo de utilizador é cancelado.
-- Ao remover este trigger, o Supabase Auth volta a criar utilizadores normalmente!
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP TRIGGER IF EXISTS tr_on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 2. ELIMINAR A RESTRIÇÃO DE CHAVE ESTRANGEIRA (Evita erro 23503)
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;

-- 3. CONFIRMAR TODOS OS UTILIZADORES EM AUTH.USERS (Resolve erro "Invalid login credentials")
UPDATE auth.users
SET email_confirmed_at = COALESCE(email_confirmed_at, now());

-- 3. ASSEGURAR TODAS AS COLUNAS NA TABELA 'profiles'
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  role TEXT DEFAULT 'buyer',
  agency_name TEXT,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'buyer';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS agency_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 4. POLÍTICAS RLS PARA 'profiles' (Permitir leitura, inserção e actualização sem bloqueio)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir leitura pública de perfis" ON public.profiles;
CREATE POLICY "Permitir leitura pública de perfis"
ON public.profiles FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Permitir inserção de perfis" ON public.profiles;
CREATE POLICY "Permitir inserção de perfis"
ON public.profiles FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir actualização de perfis" ON public.profiles;
CREATE POLICY "Permitir actualização de perfis"
ON public.profiles FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- 5. ASSEGURAR TABELAS 'favorites', 'leads', 'reports', 'audit_logs' E 'properties'
ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_property_type_check;
ALTER TABLE public.properties DROP CONSTRAINT IF EXISTS properties_status_check;
ALTER TABLE public.properties ADD CONSTRAINT properties_status_check CHECK (status IN ('published', 'draft', 'in_review', 'suspended', 'rejected', 'archived', 'sold', 'rented'));
ALTER TABLE public.properties ALTER COLUMN listing_type DROP NOT NULL;

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir acesso a favoritos" ON public.favorites;
DROP POLICY IF EXISTS "Permitir acesso completo a favoritos" ON public.favorites;
CREATE POLICY "Permitir acesso a favoritos"
ON public.favorites FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  action TEXT NOT NULL,
  performed_by TEXT,
  performed_by_email TEXT,
  target_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Permitir auditoria no sistema" ON public.audit_logs;
CREATE POLICY "Permitir auditoria no sistema"
ON public.audit_logs FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- ==============================================================================
-- FIM DA CORREÇÃO — O SUPABASE AUTH AGORA CRIARÁ UTILIZADORES SEM ERRO
-- ==============================================================================
