import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { initializePasswordLink, supabase } from '../services/supabase';

export function PasswordSetupPage() {
  const [linkState, setLinkState] = useState<'checking' | 'ready' | 'invalid'>('checking');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    let active = true;
    void initializePasswordLink().then(valid => {
      if (active) setLinkState(valid ? 'ready' : 'invalid');
    });
    return () => { active = false; };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.code === 'weak_password' ? 'Choose a stronger password and try again.' : 'Your password could not be updated. Request a new link and try again.');
        return;
      }
      await supabase.auth.signOut();
      setPassword('');
      setConfirmation('');
      setComplete(true);
    } catch {
      setError('Your password could not be updated. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-950 px-4 py-12 text-white">
      <section className="w-full max-w-md rounded-3xl border border-emerald-700 bg-emerald-900 p-6 shadow-2xl sm:p-8" aria-labelledby="password-heading">
        <div className="mb-6 flex items-center gap-3 text-school-gold"><ShieldCheck aria-hidden="true" className="h-6 w-6" /><span className="text-sm font-bold uppercase tracking-wider">Staff portal</span></div>
        <h1 id="password-heading" className="text-2xl font-bold">Set your password</h1>
        {linkState === 'checking' && <p role="status" className="mt-4 text-emerald-100">Checking your secure link…</p>}
        {linkState === 'invalid' && <div className="mt-4"><p role="alert" className="text-emerald-100">This link is invalid or has expired. Request a new link from the staff login page.</p><a href="/staff" className="mt-5 inline-block font-bold text-school-gold underline underline-offset-4">Go to staff login</a></div>}
        {complete && <div className="mt-4"><p role="status" className="text-emerald-100">Your password has been set. You can now sign in with your email and new password.</p><a href="/staff" className="mt-5 inline-block font-bold text-school-gold underline underline-offset-4">Go to staff login</a></div>}
        {linkState === 'ready' && !complete && <>
          <p className="mt-3 text-sm leading-6 text-emerald-100">Choose a password of at least 8 characters for your account.</p>
          {error && <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-950 p-3 text-sm text-red-100">{error}</p>}
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div><label htmlFor="new-password" className="mb-2 block text-sm font-semibold">New password</label><input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-xl border border-emerald-600 bg-emerald-950 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-school-gold" /></div>
            <div><label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Confirm password</label><input id="confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={event => setConfirmation(event.target.value)} className="w-full rounded-xl border border-emerald-600 bg-emerald-950 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-school-gold" /></div>
            <button type="submit" disabled={saving} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-school-gold px-4 py-3 font-bold text-emerald-950 disabled:opacity-50"><KeyRound aria-hidden="true" className="h-4 w-4" />{saving ? 'Saving…' : 'Save password'}</button>
          </form>
        </>}
      </section>
    </main>
  );
}
