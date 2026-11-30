import React, { useState } from 'react';
import useSWR from 'swr';
import { api } from '../services/api';
import {
  Bell,
  Calendar,
  Clock,
  MapPin,
  FileText,
  AlertCircle,
  Database
} from 'lucide-react';

export const NewsEventsSection: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const categories = ['All', 'Admissions', 'Academic', 'Events'];
  const { data: liveAnnouncements = [], error: announcementError, isLoading: loadingAnnouncements } = useSWR(
    ['announcements', selectedFilter],
    ([, category]) => api.getAnnouncements(category as string),
  );
  const { data: examSchedules = [], error: calendarError, isLoading: calendarLoading } = useSWR(
    'exam-schedules',
    () => api.getExamSchedules(),
  );
  const today = new Date().toISOString().slice(0, 10);
  const scheduledExams = examSchedules.filter((exam: any) => exam.exam_date >= today);
  const filteredAnnouncements = liveAnnouncements;

  return (
    <section id="news" className="py-20 bg-emerald-900/30 dark:bg-[#021d15] text-white transition-colors duration-300 relative border-t border-emerald-800/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-school-gold text-xs font-bold uppercase tracking-wider mb-3 border border-school-gold/30">
            <Bell className="w-4 h-4 text-school-gold" />
            <span>School Bulletin & Updates</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-white tracking-tight">
            Latest News & Upcoming Events
          </h2>
          <p className="mt-4 text-emerald-100/90 text-sm sm:text-base leading-relaxed">
            Stay informed on academic milestones, term calendar highlights, examination dates, and official announcements from our Lafia campus.
          </p>
        </div>

        {/* 2-Column Layout: Left Announcements, Right Events */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Announcements (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-school-blue dark:text-school-gold" />
                  <span>Notice Board & Bulletins</span>
                </h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded border border-emerald-500/30 hidden sm:inline-flex items-center gap-1">
                  <Database className="w-2.5 h-2.5" />
                  <span>Live DB</span>
                </span>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedFilter(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      selectedFilter === cat
                        ? 'bg-school-dark dark:bg-school-gold text-white dark:text-school-dark font-bold'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Announcement Items */}
            <div className="space-y-4">
              {loadingAnnouncements && <p role="status" className="text-sm text-emerald-100">Loading announcements…</p>}
              {announcementError && <p role="alert" className="text-sm text-red-300">Announcements are unavailable right now.</p>}
              {!loadingAnnouncements && !announcementError && filteredAnnouncements.length === 0 && <p className="text-sm text-emerald-100">There are no published announcements yet.</p>}
              {filteredAnnouncements.map((item) => (
                <div 
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-school-navy/30 dark:hover:border-school-gold/40 hover:shadow-md transition-all duration-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-school-navy text-white">
                        {item.category}
                      </span>
                      {(item.urgent === true || item.urgent === 1) && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          <span>Urgent</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {item.date_text}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900 dark:text-white hover:text-school-blue dark:hover:text-school-gold transition-colors">
                    {item.title}
                  </h4>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.content}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Events (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-500" />
                <span>Upcoming Calendar Events</span>
              </h3>
            </div>

            <div className="space-y-4">
              {calendarLoading && <p role="status" className="text-sm text-slate-500 dark:text-slate-400">Loading exam schedules…</p>}
              {calendarError && <p role="alert" className="text-sm text-red-300">The exam calendar is unavailable right now.</p>}
              {!calendarLoading && !calendarError && scheduledExams.length === 0 && <p className="text-sm text-emerald-100">No upcoming examinations have been scheduled.</p>}
              {scheduledExams.map((event) => (
                <div
                  key={event.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-school-gold/50 transition-all duration-200 flex gap-4"
                >
                  <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-b from-school-dark to-school-navy text-white flex flex-col items-center justify-center border border-school-gold/30">
                    <span className="text-[10px] font-bold uppercase text-school-goldLight">{new Date(`${event.exam_date}T00:00:00`).toLocaleDateString('en', { month: 'short' })}</span>
                    <span className="text-sm font-extrabold text-white text-center leading-tight">{new Date(`${event.exam_date}T00:00:00`).getDate()}</span>
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded">{event.exam_type} · {event.class_grade}</span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{event.subject}</h4>
                    <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-school-navy dark:text-school-gold" /><span>{event.start_time}–{event.end_time}</span></span>
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-school-navy dark:text-school-gold" /><span>{event.venue}</span></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Term Calendar Box */}
            <div className="p-5 rounded-2xl bg-school-dark dark:bg-black text-white border border-school-gold/30 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-school-gold">2026/2027 Academic Calendar</h4>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-300">Official</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Download the complete three-term academic schedule covering examinations, visiting days, mid-term breaks, and graduation festivities.
              </p>
              <button 
                onClick={() => alert("Hammadur Rahman Academy 2026/2027 Academic Calendar PDF will download shortly.")}
                className="w-full py-2.5 px-3 rounded-xl bg-school-navy hover:bg-school-blue text-xs font-bold text-white flex items-center justify-center gap-2 border border-school-gold/20 transition-colors"
              >
                <span>Download Term Calendar (PDF)</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
