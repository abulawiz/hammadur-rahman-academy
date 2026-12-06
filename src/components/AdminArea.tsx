import React, { useState, type FormEvent } from 'react';
import useSWR from 'swr';
import { ArrowLeft, GraduationCap, LogOut, Megaphone, MessageSquare, ShieldCheck } from 'lucide-react';

type Session = { name: string; email: string };
type Notice = { id: number; title: string; category: string; content: string; published: boolean; created_at: string };
type Inquiry = { id: number; full_name: string; email: string; phone: string; inquiry_type: string; message: string; status: string; created_at: string };

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data.error || 'Something went wrong. Please try again.'); Object.assign(error, { status: response.status }); throw error; }
  return data as T;
}
const inputClass = 'mt-2 min-h-11 w-full rounded-lg border border-emerald-700 bg-emerald-950 px-3 py-2 text-sm text-white focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/40';
const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-2 text-sm font-bold text-emerald-950 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 disabled:opacity-60';

export function AdminArea() {
  const { data: session, error: sessionError, isLoading, mutate: refreshSession } = useSWR<Session>('/api/auth/session', request, { shouldRetryOnError: false, revalidateOnFocus: false });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [section, setSection] = useState<'notices' | 'inquiries'>('notices');

  async function login(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    try { const user = await request<Session>('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }); setPassword(''); await refreshSession(user, { revalidate: false }); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to sign in.'); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true); setError('');
    try { await request('/api/auth/logout', { method: 'POST' }); await refreshSession(undefined, { revalidate: false }); }
    catch { setError('Unable to sign out. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="min-h-screen bg-[#023a1e] font-sans text-emerald-50">
    <header className="border-b border-emerald-700 bg-[#03542c] px-5 py-5"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4"><a href="/" className="flex items-center gap-3 text-sm font-bold text-white"><GraduationCap className="h-7 w-7 text-amber-300" aria-hidden="true"/><span>Hammadur Rahman Academy<br/><span className="text-xs font-medium text-emerald-200">School administration</span></span></a>{session && <button onClick={logout} disabled={busy} className="flex items-center gap-2 rounded-lg border border-emerald-500 px-3 py-2 text-sm hover:bg-emerald-800"><LogOut className="h-4 w-4" aria-hidden="true"/> Sign out</button>}</div></header>
    <main className="mx-auto max-w-6xl px-5 py-10 sm:py-16">
      {isLoading ? <p role="status">Checking your session…</p> : !session ? <div className="mx-auto max-w-md rounded-2xl border border-emerald-700 bg-[#034d28] p-6 shadow-xl sm:p-8">
        <ShieldCheck className="h-9 w-9 text-amber-300" aria-hidden="true"/><p className="mt-6 text-sm font-bold uppercase tracking-widest text-amber-300">Staff access</p><h1 className="mt-2 font-heading text-3xl font-bold text-white">Administrator sign in</h1><p className="mt-3 text-sm leading-6 text-emerald-100">Sign in with your school administrator account to manage notices and enquiries.</p>
        <form onSubmit={login} className="mt-7 flex flex-col gap-4"><label className="text-sm font-medium">Email address<input className={inputClass} type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label><label className="text-sm font-medium">Password<input className={inputClass} type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>{(error || (sessionError && sessionError.status !== 401)) && <p role="alert" className="text-sm text-amber-200">{error || sessionError.message}</p>}<button className={buttonClass} disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}</button></form>
        <p className="mt-5 text-sm leading-6 text-emerald-200">Need access? Contact your school administrator.</p><a href="/" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true"/> Return to website</a>
      </div> : <><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-sm font-bold uppercase tracking-widest text-amber-300">School office</p><h1 className="mt-2 font-heading text-3xl font-bold text-white sm:text-4xl">Welcome, {session.name}</h1><p className="mt-2 text-sm text-emerald-200">Manage school notices and view messages from families.</p></div><span className="text-sm text-emerald-200">{session.email}</span></div>
        {error && <p role="alert" className="mt-4 text-amber-200">{error}</p>}
        <div className="mt-8 flex gap-2 border-b border-emerald-700" role="tablist" aria-label="Admin sections"><button role="tab" aria-selected={section === 'notices'} onClick={() => setSection('notices')} className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${section === 'notices' ? 'border-amber-300 text-amber-300' : 'border-transparent text-emerald-200'}`}><Megaphone className="h-4 w-4"/> Notices</button><button role="tab" aria-selected={section === 'inquiries'} onClick={() => setSection('inquiries')} className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${section === 'inquiries' ? 'border-amber-300 text-amber-300' : 'border-transparent text-emerald-200'}`}><MessageSquare className="h-4 w-4"/> Enquiries</button></div>
        {section === 'notices' ? <Notices /> : <Inquiries />}</>}
    </main></div>;
}

function Notices() {
  const { data, error, mutate, isLoading } = useSWR<Notice[]>('/api/admin/notices', request, { shouldRetryOnError: false });
  const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; setBusy(true); setMessage('');
    try { await request('/api/admin/notices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }); form.reset(); await mutate(); setMessage('Notice published.'); }
    catch (err) { setMessage(err instanceof Error ? err.message : 'Unable to publish notice.'); } finally { setBusy(false); }
  }
  async function toggle(notice: Notice) {
    setBusy(true); setMessage('');
    try { await request(`/api/admin/notices/${notice.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ published: !notice.published }) }); await mutate(); setMessage(notice.published ? 'Notice unpublished.' : 'Notice published.'); }
    catch (err) { setMessage(err instanceof Error ? err.message : 'Unable to update notice.'); } finally { setBusy(false); }
  }
  return <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]"><form onSubmit={create} className="flex flex-col gap-4 rounded-xl border border-emerald-700 bg-[#034d28] p-6"><div><h2 className="text-xl font-bold text-white">Publish a notice</h2><p className="mt-1 text-sm leading-6 text-emerald-200">Share an update with the school community.</p></div><label className="text-sm font-medium">Title<input className={inputClass} name="title" maxLength={160} required /></label><label className="text-sm font-medium">Category<input className={inputClass} name="category" maxLength={80} placeholder="e.g. School news" required /></label><label className="text-sm font-medium">Message<textarea className={`${inputClass} min-h-32`} name="content" maxLength={5000} required /></label><button type="submit" disabled={busy} className={buttonClass}>Publish notice</button><p role="status" className="text-sm text-amber-200">{message}</p></form><section aria-label="Existing notices" className="rounded-xl border border-emerald-700 bg-[#034d28] p-6"><h2 className="text-xl font-bold text-white">School notices</h2><p className="mt-1 text-sm text-emerald-200">Published notices appear on the website.</p>{isLoading && <p className="mt-5 text-sm">Loading notices…</p>}{error && <p role="alert" className="mt-5 text-sm text-amber-200">{error.message}</p>}{data?.length === 0 && <p className="mt-5 text-sm text-emerald-200">No notices yet.</p>}<div className="mt-5 flex flex-col gap-4">{data?.map(n => <article key={n.id} className="rounded-lg border border-emerald-700 bg-emerald-950/60 p-4"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-amber-300">{n.category} · {n.published ? 'Published' : 'Hidden'}</p><h3 className="mt-2 font-bold text-white">{n.title}</h3></div><button disabled={busy} onClick={() => toggle(n)} className="text-sm font-semibold text-amber-300 underline underline-offset-4 disabled:opacity-60">{n.published ? 'Unpublish' : 'Publish'}</button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-emerald-100">{n.content}</p></article>)}</div></section></div>;
}

function Inquiries() {
  const { data, error, isLoading } = useSWR<Inquiry[]>('/api/admin/inquiries', request, { shouldRetryOnError: false });
  return <section className="mt-8 rounded-xl border border-emerald-700 bg-[#034d28] p-6"><h2 className="text-xl font-bold text-white">Messages to the school</h2><p className="mt-1 text-sm text-emerald-200">The latest enquiries submitted through the website.</p>{isLoading && <p className="mt-5 text-sm">Loading enquiries…</p>}{error && <p role="alert" className="mt-5 text-sm text-amber-200">{error.message}</p>}{data?.length === 0 && <p className="mt-5 text-sm text-emerald-200">No enquiries yet.</p>}<div className="mt-5 flex flex-col gap-4">{data?.map(item => <article key={item.id} className="rounded-lg border border-emerald-700 bg-emerald-950/60 p-4"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold text-white">{item.full_name}</h3><time className="text-sm text-emerald-200">{new Date(item.created_at).toLocaleDateString()}</time></div><p className="mt-1 text-sm text-amber-300">{item.inquiry_type} · {item.status}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-emerald-100">{item.message}</p><div className="mt-4 flex flex-wrap gap-4 text-sm text-emerald-200"><a className="underline" href={`mailto:${item.email}`}>{item.email}</a><span>{item.phone}</span></div></article>)}</div></section>;
}
