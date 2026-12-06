import express from 'express';
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';

if (process.env.NODE_ENV !== 'production') config({ path: '.env.development.local' });

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

function client(token?: string) {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase configuration is unavailable');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined });
}

function tokenFrom(req: express.Request) {
  const cookie = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith('hra_session='));
  return cookie?.slice('hra_session='.length);
}

function cookieOptions(req: express.Request) {
  const secure = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL) || req.get('x-forwarded-proto')?.split(',')[0].trim() === 'https';
  return { httpOnly: true, secure, sameSite: secure ? 'none' as const : 'strict' as const, path: '/' };
}

app.use((req, res, next) => {
  if (!['POST', 'PATCH', 'DELETE'].includes(req.method)) return next();
  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  try {
    if (!origin || new URL(origin).host !== host) return res.status(403).json({ error: 'Request origin is not allowed.' });
  } catch { return res.status(403).json({ error: 'Request origin is not allowed.' }); }
  next();
});

async function requireAdmin(req: express.Request, res: express.Response) {
  const token = tokenFrom(req);
  if (!token) { res.status(401).json({ error: 'Please sign in.' }); return null; }
  const supabase = client(token);
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) { res.clearCookie('hra_session', cookieOptions(req)); res.status(401).json({ error: 'Your session has expired. Please sign in again.' }); return null; }
  const { data: profile, error: profileError } = await supabase.from('profiles').select('display_name,role').eq('id', user.id).maybeSingle();
  if (profileError || profile?.role !== 'admin') { res.status(403).json({ error: 'This account does not have administrator access.' }); return null; }
  return { supabase, user, profile };
}

app.get(['/health', '/api/health', '/api'], (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || email.length > 254 || !password || password.length > 1024) return res.status(400).json({ error: 'Enter your email and password.' });
  try {
    const supabase = client();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      const message = error?.status === 429 ? 'Too many attempts. Please try again later.' : error?.code === 'email_not_confirmed' ? 'Please confirm your email before signing in.' : 'Invalid email or password.';
      return res.status(error?.status === 429 ? 429 : 401).json({ error: message });
    }
    const authorized = client(data.session.access_token);
    const { data: profile, error: profileError } = await authorized.from('profiles').select('display_name,role').eq('id', data.user.id).maybeSingle();
    if (profileError || profile?.role !== 'admin') return res.status(403).json({ error: 'This account does not have administrator access.' });
    res.cookie('hra_session', data.session.access_token, { ...cookieOptions(req), maxAge: Math.min(data.session.expires_in * 1000, 3600000) });
    return res.json({ name: profile.display_name || 'Administrator', email: data.user.email });
  } catch { return res.status(503).json({ error: 'Sign in is temporarily unavailable.' }); }
});

app.post('/api/auth/logout', async (req, res) => {
  const token = tokenFrom(req);
  res.clearCookie('hra_session', cookieOptions(req));
  if (token) {
    try {
      const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (url && key) await fetch(`${url}/auth/v1/logout`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${token}` } });
    } catch { /* The local session is cleared even if the remote session has expired. */ }
  }
  res.json({ success: true });
});

app.get('/api/auth/session', async (req, res) => {
  try { const auth = await requireAdmin(req, res); if (auth) res.json({ name: auth.profile.display_name || 'Administrator', email: auth.user.email }); }
  catch { res.status(503).json({ error: 'Session verification is temporarily unavailable.' }); }
});

app.get('/api/notices', async (_req, res) => {
  try {
    const { data, error } = await client().from('announcements').select('id,title,date_text,category,content,urgent').eq('published', true).order('created_at', { ascending: false }).limit(12);
    if (error) throw error;
    res.json(data);
  } catch { res.status(503).json({ error: 'School notices are temporarily unavailable.' }); }
});

app.post('/api/inquiries', async (req, res) => {
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const inquiryType = typeof req.body?.inquiryType === 'string' ? req.body.inquiryType.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (fullName.length < 2 || fullName.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length < 7 || phone.length > 30 || !['General Inquiry', 'Admissions', 'Campus Visit', 'School Fees'].includes(inquiryType) || message.length < 2 || message.length > 3000) return res.status(400).json({ error: 'Please check the form fields and try again.' });
  try {
    const { error } = await client().from('inquiries').insert({ full_name: fullName, email, phone, inquiry_type: inquiryType, message });
    if (error) throw error;
    res.status(201).json({ success: true });
  } catch { res.status(503).json({ error: 'We could not save your message. Please try again later.' }); }
});

app.get('/api/admin/:section', async (req, res) => {
  try {
    const auth = await requireAdmin(req, res); if (!auth) return;
    if (req.params.section === 'inquiries') {
      const { data, error } = await auth.supabase.from('inquiries').select('id,full_name,email,phone,inquiry_type,message,status,created_at').order('created_at', { ascending: false }).limit(100);
      if (error) throw error; return res.json(data);
    }
    if (req.params.section === 'notices') {
      const { data, error } = await auth.supabase.from('announcements').select('id,title,category,content,published,created_at').order('created_at', { ascending: false }).limit(100);
      if (error) throw error; return res.json(data);
    }
    return res.status(404).json({ error: 'Not found.' });
  } catch { return res.status(503).json({ error: 'The school database is temporarily unavailable.' }); }
});

app.post('/api/admin/notices', async (req, res) => {
  try {
    const auth = await requireAdmin(req, res); if (!auth) return;
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    if (!title || title.length > 160 || !category || category.length > 80 || !content || content.length > 5000) return res.status(400).json({ error: 'Complete all fields within the permitted length.' });
    const { error } = await auth.supabase.from('announcements').insert({ title, category, content, published: true });
    if (error) throw error; return res.status(201).json({ success: true });
  } catch { return res.status(503).json({ error: 'Could not save the notice.' }); }
});

app.patch('/api/admin/notices/:id', async (req, res) => {
  try {
    const auth = await requireAdmin(req, res); if (!auth) return;
    if (!/^\d+$/.test(req.params.id) || typeof req.body?.published !== 'boolean') return res.status(400).json({ error: 'Invalid request.' });
    const { data, error } = await auth.supabase.from('announcements').update({ published: req.body.published }).eq('id', req.params.id).select('id').maybeSingle();
    if (error) throw error; return data ? res.json({ success: true }) : res.status(404).json({ error: 'Notice not found.' });
  } catch { return res.status(503).json({ error: 'Could not update the notice.' }); }
});

app.use((_req, res) => res.status(404).json({ error: 'The requested school service was not found.' }));
export default app;
