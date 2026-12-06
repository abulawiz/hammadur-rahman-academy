import React from 'react';
import useSWR from 'swr';
import { CalendarDays, Megaphone } from 'lucide-react';

type Notice = { id: number; title: string; date_text: string; category: string; content: string; urgent: boolean };
async function loadNotices(url: string): Promise<Notice[]> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('School notices are temporarily unavailable.');
  return response.json();
}
export const NewsEventsSection: React.FC = () => {
  const { data, error, isLoading } = useSWR('/api/notices', loadNotices);
  return <section id="news" className="border-t border-emerald-700/40 bg-[#046a38] py-20 text-white transition-colors duration-300 dark:bg-[#03542c]"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-3xl text-center"><p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-school-gold"><Megaphone className="h-4 w-4" aria-hidden="true"/> School notices</p><h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">News & term dates</h2><p className="mt-4 text-sm leading-7 text-emerald-100/90 sm:text-base">The latest updates from the school office.</p></div><div className="mx-auto mt-10 max-w-3xl"><div aria-live="polite">{isLoading && <p className="text-center text-sm text-emerald-100">Loading school notices…</p>}{error && <p className="text-center text-sm text-emerald-100">School notices are temporarily unavailable. Please contact the school office.</p>}{data?.length === 0 && <p className="text-center text-sm text-emerald-100">There are no published notices yet. Please contact the school office for current dates.</p>}</div><div className="flex flex-col gap-4">{data?.map(notice => <article key={notice.id} className="rounded-xl border border-emerald-700/60 bg-[#034d28] p-6 sm:p-8"><div className="flex items-start gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-school-gold"><CalendarDays className="h-5 w-5" aria-hidden="true"/></span><div><p className="text-sm font-semibold text-school-gold">{notice.category} · {notice.date_text}{notice.urgent ? ' · Urgent' : ''}</p><h3 className="mt-2 text-lg font-semibold text-white">{notice.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-100/90">{notice.content}</p></div></div></article>)}</div></div></div></section>;
};
