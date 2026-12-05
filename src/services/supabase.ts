import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
}

const initialHash = new URLSearchParams(window.location.hash.slice(1));
const initialQuery = new URLSearchParams(window.location.search);
const linkType = initialHash.get('type');
export const isPasswordSetupLink = linkType === 'invite' || linkType === 'recovery' ||
  (window.location.pathname === '/auth/callback' && (initialQuery.has('code') || initialHash.has('error')));

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: !isPasswordSetupLink,
  },
});

let passwordLinkSession: Promise<boolean> | undefined;

export function initializePasswordLink(): Promise<boolean> {
  if (!passwordLinkSession) {
    passwordLinkSession = (async () => {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const query = new URLSearchParams(window.location.search);
      window.history.replaceState(null, '', window.location.pathname);
      if (hash.has('error') || query.has('error')) return false;
      const accessToken = hash.get('access_token');
      const refreshToken = hash.get('refresh_token');
      if ((hash.get('type') === 'invite' || hash.get('type') === 'recovery') && accessToken && refreshToken) {
        const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        return !error && !!data.user;
      }
      const code = query.get('code');
      if (code && window.location.pathname === '/auth/callback') {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        return !error && !!data.user;
      }
      return false;
    })().catch(() => false);
  }
  return passwordLinkSession;
}
