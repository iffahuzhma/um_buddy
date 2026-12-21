import { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Check,
  Plus,
  Search,
  Trash2,
  CalendarDays,
  BookOpen,
  Bus,
  GraduationCap,
} from 'lucide-react';
import {
  COURSES,
  STUDENT_PROFILE,
  type ReminderItem,
  type TimetableSlot,
} from '../data/umData';
import { MEDIA } from '../data/media';
import type { MayaSubTab, QuizStats, SectionId, SpectrumSubTab } from '../types';
import { SmartImage } from './SmartImage';

interface OverviewViewProps {
  reminders: ReminderItem[];
  onToggleReminder: (id: string) => void;
  onAddReminder: (title: string, source: ReminderItem['source'], dueLabel: string) => void;
  onDeleteReminder: (id: string) => void;
  timetable: TimetableSlot[];
  checkedInCourseCodes: string[];
  quizStats: QuizStats;
  onNavigate: (section: SectionId, subTab?: SpectrumSubTab | MayaSubTab) => void;
  onOpenAssistant: (prompt?: string) => void;
}

function formatHour(hour: number): string {
  const h = Math.floor(hour);
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}:00 ${period}`;
}

export function OverviewView({
  reminders,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
  timetable,
  checkedInCourseCodes,
  quizStats,
  onNavigate,
  onOpenAssistant,
}: OverviewViewProps) {
  const [quickQuery, setQuickQuery] = useState('');
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSource, setNewSource] = useState<ReminderItem['source']>('Spectrum');
  const [newDue, setNewDue] = useState('');

  const openAttendanceCourse = COURSES.find(
    (c) => c.attendanceWindowOpen && !checkedInCourseCodes.includes(c.code)
  );
  const activeReminders = reminders.filter((r) => !r.done);
  const todaySlots = timetable.filter((t) => t.day === 'Mon' || t.day === 'Thu').slice(0, 3);

  function handleQuickAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    onOpenAssistant(quickQuery.trim());
    setQuickQuery('');
  }

  function handleAddReminderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddReminder(newTitle.trim(), newSource, newDue.trim() || 'This week');
    setNewTitle('');
    setNewDue('');
    setShowAddReminder(false);
  }

  return (
    <div className="space-y-8">
      {/* Calm editorial greeting banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-[#12284C] min-h-[220px] flex items-end">
        <SmartImage
          src={MEDIA.heroCampus}
          alt="Universiti Malaya sunlit campus courtyard"
          fallbackTitle="Universiti Malaya Campus"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E3A]/90 via-[#12284C]/55 to-[#12284C]/20" />

        <div className="relative w-full p-6 md:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-white/80 tracking-wide">
              {STUDENT_PROFILE.currentWeek} · {STUDENT_PROFILE.semesterLabel} · {STUDENT_PROFILE.defaultOcc}
            </p>
            <h1 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
              Good afternoon, {STUDENT_PROFILE.shortName}
            </h1>
            <p className="text-sm text-white/85 leading-relaxed">
              Your classes, live campus shuttles, and university services in one quiet workspace.
            </p>
          </div>

          <form onSubmit={handleQuickAsk} className="w-full lg:max-w-sm">
            <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-xl p-1.5 shadow-sm">
              <Search className="w-4 h-4 text-[#64748B] ml-2.5 shrink-0" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search past papers or ask UMBuddy..."
                className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-[#64748B] py-1.5 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ask AI
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Single calm attendance alert strip only when an attendance window is open */}
      {openAttendanceCourse && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-[#FBF6EA] border border-[#E6D4A7]">
          <div className="flex items-start gap-3">
            <Bell className="w-4 h-4 text-[#9A6F18] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">
                Attendance window open for {openAttendanceCourse.code} ({openAttendanceCourse.occ})
              </p>
              <p className="text-xs text-[#645537] mt-0.5">
                {openAttendanceCourse.title} · {openAttendanceCourse.venue} · Session code{' '}
                <span className="font-mono font-semibold">{openAttendanceCourse.attendanceCode}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('spectrum', 'courses')}
            className="px-4 py-2 text-xs font-semibold text-[#12284C] bg-white border border-[#DEC993] hover:bg-[#FFFDF7] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
          >
            Check in now
          </button>
        </div>
      )}

      {/* Three visual hero cards — NO CGPA shown first */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-[#0F172A]">Your campus spaces</h2>
          <p className="text-xs text-[#64748B]">Three unified hubs · Choose where to begin</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: UM Spectrum & Exam */}
          <button
            type="button"
            onClick={() => onNavigate('spectrum', 'courses')}
            className="group text-left rounded-2xl overflow-hidden bg-white border border-[#E4E7EC] hover:border-[#12284C]/35 transition-colors flex flex-col cursor-pointer"
          >
            <div className="relative h-44 w-full overflow-hidden">
              <SmartImage
                src={MEDIA.spectrumStudy}
                alt="Quiet minimalist study desk overlooking campus trees"
                fallbackTitle="UM Spectrum & Exam"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-medium text-white/90">Academics</span>
                <ArrowUpRight className="w-4 h-4 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">Spectrum & Exam</h3>
                <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                  OCC-organized courses, past papers, attendance alerts, and exam seating.
                </p>
              </div>
              <p className="text-xs text-[#64748B] tabular-nums pt-2 border-t border-[#F1F5F9]">
                Next: WIA1001 · Today 2:00 PM · DK2
              </p>
            </div>
          </button>

          {/* Card 2: UM Touch */}
          <button
            type="button"
            onClick={() => onNavigate('touch')}
            className="group text-left rounded-2xl overflow-hidden bg-white border border-[#E4E7EC] hover:border-[#12284C]/35 transition-colors flex flex-col cursor-pointer"
          >
            <div className="relative h-44 w-full overflow-hidden">
              <SmartImage
                src={MEDIA.campusBus}
                alt="Clean electric university shuttle bus along a tree-lined campus road"
                fallbackTitle="UM Touch Live Shuttle"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-medium text-white/90">Campus Life</span>
                <ArrowUpRight className="w-4 h-4 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">UM Touch</h3>
                <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                  Live campus bus map, crowd levels, and stop arrival alerts.
                </p>
              </div>
              <p className="text-xs text-[#64748B] tabular-nums pt-2 border-t border-[#F1F5F9]">
                Route A · Approaching KK12 in ~4 min
              </p>
            </div>
          </button>

          {/* Card 3: UM Maya */}
          <button
            type="button"
            onClick={() => onNavigate('maya', 'timetable')}
            className="group text-left rounded-2xl overflow-hidden bg-white border border-[#E4E7EC] hover:border-[#12284C]/35 transition-colors flex flex-col cursor-pointer"
          >
            <div className="relative h-44 w-full overflow-hidden">
              <SmartImage
                src={MEDIA.mayaLibrary}
                alt="Bright modern university library atrium with natural timber"
                fallbackTitle="UM Maya Services"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-white">
                <span className="text-xs font-medium text-white/90">Administration</span>
                <ArrowUpRight className="w-4 h-4 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">UM Maya</h3>
                <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                  Synced timetable, fees, financial assistance, and course registration.
                </p>
              </div>
              <p className="text-xs text-[#64748B] tabular-nums pt-2 border-t border-[#F1F5F9]">
                1 item due 05 Jan · Timetable synced
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Calm 2-column rhythm: Priority Reminders + Linked Timetable */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reminders */}
        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Reminders</h2>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                {activeReminders.length} open across Spectrum, Exam, and Maya
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddReminder((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#12284C] bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E4E7EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          {showAddReminder && (
            <form
              onSubmit={handleAddReminderSubmit}
              className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-3"
            >
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Reminder title (e.g., Revise WIA1003 cache notes)"
                className="w-full h-10 px-3.5 text-sm bg-white border border-[#E4E7EC] rounded-lg focus:outline-none focus:border-[#12284C]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value as ReminderItem['source'])}
                  aria-label="Reminder source"
                  className="h-9 px-3 text-xs bg-white border border-[#E4E7EC] rounded-lg text-[#0F172A]"
                >
                  <option value="Spectrum">Spectrum</option>
                  <option value="Exam">Exam</option>
                  <option value="Maya">Maya</option>
                  <option value="Touch">Touch</option>
                </select>
                <input
                  type="text"
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  placeholder="Due date label"
                  className="flex-1 min-w-[140px] h-9 px-3 text-xs bg-white border border-[#E4E7EC] rounded-lg focus:outline-none focus:border-[#12284C]"
                />
                <button
                  type="submit"
                  className="h-9 px-4 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#F1F5F9]">
            {reminders.length === 0 ? (
              <p className="py-8 text-sm text-[#64748B] text-center">
                All caught up. Add a reminder whenever you want a gentle nudge.
              </p>
            ) : (
              reminders.map((item) => (
                <div key={item.id} className="flex items-start gap-3.5 py-3.5 group">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(item.id)}
                    aria-label={item.done ? 'Mark incomplete' : 'Mark complete'}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      item.done
                        ? 'bg-[#12284C] border-[#12284C] text-white'
                        : 'border-[#CBD5E1] hover:border-[#12284C] bg-white'
                    }`}
                  >
                    {item.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm leading-snug ${
                        item.done ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                      {item.source}
                      {item.courseCode ? ` · ${item.courseCode}` : ''} · {item.dueLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(item.id)}
                    aria-label="Delete reminder"
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 text-[#94A3B8] hover:text-red-600 transition-opacity cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Linked Timetable Preview + Quiz Invitation */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#12284C]" />
                <h2 className="text-base font-semibold text-[#0F172A]">Linked timetable</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('maya', 'timetable')}
                className="text-xs font-semibold text-[#12284C] hover:underline cursor-pointer"
              >
                Full week
              </button>
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {todaySlots.map((slot) => (
                <div key={slot.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">
                      {slot.courseCode} · {slot.type}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5 truncate">
                      {slot.occ} · {slot.venue}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-xs font-medium text-[#1E293B]">{slot.day}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{formatHour(slot.startHour)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[#0F172A]">Revision quiz practice</h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Short topic-based quizzes for WIA1001, WIA1003, WIX1002, and WIX1001.
                </p>
              </div>
              <BookOpen className="w-5 h-5 text-[#B78A28] shrink-0 mt-0.5" />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9]">
              <p className="text-xs text-[#64748B] tabular-nums">
                {quizStats.totalAnswered > 0
                  ? `Best score: ${quizStats.bestScore}/${quizStats.bestTotal}`
                  : '8 curated revision questions ready'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('spectrum', 'quiz')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start quiz
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle quick-link footer row */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E4E7EC] text-xs text-[#64748B]">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('maya', 'record')}
            className="inline-flex items-center gap-1.5 hover:text-[#12284C] transition-colors cursor-pointer"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Academic record & CGPA (private)</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('touch')}
            className="inline-flex items-center gap-1.5 hover:text-[#12284C] transition-colors cursor-pointer"
          >
            <Bus className="w-3.5 h-3.5" />
            <span>Shuttle schedule</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('helpdesk')}
          className="hover:text-[#12284C] transition-colors cursor-pointer"
        >
          Need help? Visit Helpdesk
        </button>
      </section>
    </div>
  );
}
