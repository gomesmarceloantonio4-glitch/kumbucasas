import { createClient } from '@supabase/supabase-js';

// Provided by user for KumbuCasa:
// Supabase URL: https://fsxfvcpbkhvewfefgliq.supabase.co
// Supabase ANON KEY: sb_publishable_wPyZBlACYAtObkZzyb0GUg_yGX5u25R

const defaultUrl = 'https://fsxfvcpbkhvewfefgliq.supabase.co';
const defaultKey = 'sb_publishable_wPyZBlACYAtObkZzyb0GUg_yGX5u25R';

/**
 * Normalizes any Supabase endpoint URL to the project base origin.
 * Removes /rest/v1/, /auth/v1/, and trailing slashes so the JS client functions properly.
 */
export function normalizeSupabaseUrl(url?: string): string {
  if (!url || typeof url !== 'string') return defaultUrl;
  return url
    .trim()
    .replace(/\/rest\/v1\/?.*$/i, '')
    .replace(/\/auth\/v1\/?.*$/i, '')
    .replace(/\/+$/, '');
}

const rawUrl = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL)
  ? String(import.meta.env.VITE_SUPABASE_URL)
  : defaultUrl;

const rawKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY)
  ? String(import.meta.env.VITE_SUPABASE_ANON_KEY)
  : defaultKey;

export const SUPABASE_URL = normalizeSupabaseUrl(rawUrl);
export const SUPABASE_ANON_KEY = (rawKey || defaultKey).trim();

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface SupabaseConnectionStatus {
  connected: boolean;
  message: string;
  tablesFound?: string[];
}

export async function testSupabaseConnection(): Promise<SupabaseConnectionStatus> {
  try {
    const { error } = await supabase.from('properties').select('id').limit(1);
    
    if (error) {
      if (error.code === '42P01' || error.message.includes('relation "properties" does not exist') || error.code === 'PGRST204') {
        return {
          connected: true,
          message: 'Supabase conectado com sucesso. O esquema SQL precisa ser executado no SQL Editor.',
        };
      }
      return {
        connected: false,
        message: `Erro de comunicação: ${error.message} (${error.code || ''})`,
      };
    }

    return {
      connected: true,
      message: 'Supabase conectado e operacional.',
      tablesFound: ['properties'],
    };
  } catch (err) {
    return {
      connected: false,
      message: err instanceof Error ? err.message : String(err),
    };
  }
}
