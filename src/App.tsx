import { useEffect, useState } from 'react';
import {
  BookOpen,
  Bus,
  GraduationCap,
  HelpCircle,
  Home,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import {
  INITIAL_FEES,
  INITIAL_REMINDERS,
  INITIAL_TICKETS,
  INITIAL_TIMETABLE,
  STUDENT_PROFILE,
  type BusStop,
  type CourseMaterial,
  type FeeItem,
  type HelpdeskTicket,
  type ReminderItem,
  type TimetableSlot,
} from './data/umData';
import { MEDIA } from './data/media';
import type { MayaSubTab, QuizStats, SectionId, SpectrumSubTab, ToastNotice } from './types';
import { SmartImage } from './components/SmartImage';
import { OverviewView } from './components/OverviewView';
import { SpectrumExamView } from './components/SpectrumExamView';
import { TouchBusView } from './components/TouchBusView';
import { MayaPortalView } from './components/MayaPortalView';
import { HelpdeskView } from './components/HelpdeskView';
import { AssistantDrawer } from './components/AssistantDrawer';
import { MaterialPreviewModal } from './components/MaterialPreviewModal';

const STORAGE_KEY = 'umbuddy_state_v1';

interface PersistedState {
  reminders: ReminderItem[];
  timetable: TimetableSlot[];
  fees: FeeItem[];
  checkedInCourseCodes: string[];
  subscribedStopIds: string[];
  uploadedAidIds: string[];
  tickets: HelpdeskTicket[];
  quizStats: QuizStats;
}

const DEFAULT_PERSISTED: PersistedState = {
  reminders: INITIAL_REMINDERS,
  timetable: INITIAL_TIMETABLE,
  fees: INITIAL_FEES,
  checkedInCourseCodes: [],
  subscribedStopIds: ['kk12'],
  uploadedAidIds: [],
  tickets: INITIAL_TICKETS,
  quizStats: { bestScore: 0, bestTotal: 8, totalAnswered: 0, lastCourse: 'All' },
};

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export default function App() {
  const [section, setSection] = useState<SectionId>('overview');
  const [spectrumTab, setSpectrumTab] = useState<SpectrumSubTab>('courses');
  const [mayaTab, setMayaTab] = useState<MayaSubTab>('timetable');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [state, setState] = useState<PersistedState>(() => loadState());
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInitialPrompt, setAssistantInitialPrompt] = useState<string | undefined>(undefined);
  const [previewMaterial, setPreviewMaterial] = useState<CourseMaterial | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  function notify(message: string, tone: ToastNotice['tone'] = 'info') {
    const id = String(Date.now());
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3600);
  }

  function handleNavigate(nextSection: SectionId, subTab?: string) {
    setSection(nextSection);
    if (nextSection === 'spectrum' && subTab) {
      setSpectrumTab(subTab as SpectrumSubTab);
    }
    if (nextSection === 'maya' && subTab) {
      setMayaTab(subTab as MayaSubTab);
    }
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleOpenAssistant(prompt?: string) {
    setAssistantInitialPrompt(prompt);
    setAssistantOpen(true);
  }

  function handleToggleReminder(id: string) {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
    }));
  }

  function handleAddReminder(title: string, source: ReminderItem['source'], dueLabel: string) {
    const next: ReminderItem = {
      id: `r-${Date.now()}`,
      title,
      source,
      dueLabel,
      priority: 'medium',
      done: false,
    };
    setState((prev) => ({ ...prev, reminders: [next, ...prev.reminders] }));
    notify('Reminder added.', 'success');
  }

  function handleDeleteReminder(id: string) {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }

  function handleCheckIn(courseCode: string) {
    setState((prev) => {
      if (prev.checkedInCourseCodes.includes(courseCode)) return prev;
      return {
        ...prev,
        checkedInCourseCodes: [...prev.checkedInCourseCodes, courseCode],
        reminders: prev.reminders.map((r) =>
          r.courseCode === courseCode && r.title.toLowerCase().includes('attendance window')
            ? { ...r, done: true }
            : r
        ),
      };
    });
  }

  function handleUpdateQuizStats(score: number, total: number, course: string) {
    setState((prev) => {
      const ratio = score / Math.max(1, total);
      const prevRatio = prev.quizStats.bestScore / Math.max(1, prev.quizStats.bestTotal);
      const isBetter = prev.quizStats.totalAnswered === 0 || ratio >= prevRatio;
      return {
        ...prev,
        quizStats: {
          bestScore: isBetter ? score : prev.quizStats.bestScore,
          bestTotal: isBetter ? total : prev.quizStats.bestTotal,
          totalAnswered: prev.quizStats.totalAnswered + total,
          lastCourse: course,
        },
      };
    });
  }

  function handleToggleStopAlert(stop: BusStop) {
    setState((prev) => {
      const exists = prev.subscribedStopIds.includes(stop.id);
      notify(
        exists
          ? `Turned off arrival alerts for ${stop.shortName}.`
          : `Arrival alert enabled for ${stop.shortName} (3 min notice).`,
        exists ? 'info' : 'success'
      );
      return {
        ...prev,
        subscribedStopIds: exists
          ? prev.subscribedStopIds.filter((id) => id !== stop.id)
          : [...prev.subscribedStopIds, stop.id],
      };
    });
  }

  function handleAddCourseSlot(slot: TimetableSlot) {
    setState((prev) => ({ ...prev, timetable: [...prev.timetable, slot] }));
  }

  function handleRemoveCourseCode(courseCode: string) {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.courseCode !== courseCode),
    }));
  }

  function handlePayFee(feeId: string) {
    const receipt = `UM-RCP-2026-${Math.floor(10000 + Math.random() * 89999)}`;
    setState((prev) => ({
      ...prev,
      fees: prev.fees.map((f) =>
        f.id === feeId ? { ...f, status: 'Paid', receiptNo: receipt } : f
      ),
    }));
    notify(`Payment recorded. Receipt ${receipt} generated.`, 'success');
  }

  function handleUploadAidDoc(aidId: string) {
    setState((prev) => ({
      ...prev,
      uploadedAidIds: prev.uploadedAidIds.includes(aidId)
        ? prev.uploadedAidIds
        : [...prev.uploadedAidIds, aidId],
    }));
    notify('Document uploaded for bursary review.', 'success');
  }

  function handleSubmitTicket(
    category: HelpdeskTicket['category'],
    subject: string,
    description: string
  ) {
    const id = `HD-${Math.floor(2100 + Math.random() * 800)}`;
    const ticket: HelpdeskTicket = {
      id,
      category,
      subject,
      description,
      createdAt: '20 Dec 2026',
      status: 'Open',
    };
    setState((prev) => ({ ...prev, tickets: [ticket, ...prev.tickets] }));
    notify(`Ticket ${id} submitted to ${category}.`, 'success');
  }

  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? 'bg-[#12284C] text-white'
        : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E4E7EC]">
      {/* Brand wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#F1F5F9]">
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="text-xl font-bold tracking-tight text-[#12284C] cursor-pointer whitespace-nowrap"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          UMBuddy
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation cleanly divided into 3 campus sections + Overview + Helpdesk */}
      <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6" aria-label="Primary navigation">
        <div>
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className={navItemClass(section === 'overview')}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Overview</span>
          </button>
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold text-[#94A3B8] mb-1.5">Academics</p>
          <button
            type="button"
            onClick={() => handleNavigate('spectrum', 'courses')}
            className={navItemClass(section === 'spectrum')}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Spectrum & Exam</span>
          </button>
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold text-[#94A3B8] mb-1.5">Campus Life</p>
          <button
            type="button"
            onClick={() => handleNavigate('touch')}
            className={navItemClass(section === 'touch')}
          >
            <Bus className="w-4 h-4 shrink-0" />
            <span>UM Touch</span>
          </button>
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[11px] font-semibold text-[#94A3B8] mb-1.5">Administration</p>
          <button
            type="button"
            onClick={() => handleNavigate('maya', 'timetable')}
            className={navItemClass(section === 'maya')}
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>UM Maya</span>
          </button>
        </div>

        <div className="space-y-1 pt-4 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => handleNavigate('helpdesk')}
            className={navItemClass(section === 'helpdesk')}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Helpdesk</span>
          </button>
        </div>
      </nav>

      {/* Bottom AI trigger & Student identity */}
      <div className="p-3.5 border-t border-[#F1F5F9] space-y-3">
        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            handleOpenAssistant();
          }}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#FBF6EA] border border-[#E6D4A7] hover:bg-[#F6EED9] text-[#7A5610] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Ask UMBuddy AI</span>
        </button>

        <div className="flex items-center gap-3 px-2 py-1">
          <SmartImage
            src={MEDIA.avatarAisha}
            alt={STUDENT_PROFILE.name}
            className="w-9 h-9 rounded-full object-cover border border-[#E4E7EC] shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0F172A] truncate">{STUDENT_PROFILE.name}</p>
            <p className="text-[11px] text-[#64748B] truncate font-mono tabular-nums">
              {STUDENT_PROFILE.matricNo}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#0F172A]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile navigation drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#0F172A]/30 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-[268px] max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean compact mobile header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 backdrop-blur-sm border-b border-[#E4E7EC] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-2 text-[#0F172A] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="text-lg font-bold tracking-tight text-[#12284C] whitespace-nowrap cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            UMBuddy
          </button>
          <button
            type="button"
            onClick={() => handleOpenAssistant()}
            aria-label="Ask AI Assistant"
            className="px-3 py-1.5 rounded-lg bg-[#12284C] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ask AI
          </button>
        </header>

        {/* Scrollable main canvas */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-7 lg:py-10">
          {section === 'overview' && (
            <OverviewView
              reminders={state.reminders}
              onToggleReminder={handleToggleReminder}
              onAddReminder={handleAddReminder}
              onDeleteReminder={handleDeleteReminder}
              timetable={state.timetable}
              checkedInCourseCodes={state.checkedInCourseCodes}
              quizStats={state.quizStats}
              onNavigate={handleNavigate}
              onOpenAssistant={handleOpenAssistant}
            />
          )}

          {section === 'spectrum' && (
            <SpectrumExamView
              subTab={spectrumTab}
              onSubTabChange={setSpectrumTab}
              checkedInCourseCodes={state.checkedInCourseCodes}
              onCheckIn={handleCheckIn}
              onOpenAssistant={handleOpenAssistant}
              onPreviewMaterial={setPreviewMaterial}
              onNotify={notify}
              quizStats={state.quizStats}
              onUpdateQuizStats={handleUpdateQuizStats}
              onOpenTimetable={() => handleNavigate('maya', 'timetable')}
            />
          )}

          {section === 'touch' && (
            <TouchBusView
              subscribedStopIds={state.subscribedStopIds}
              onToggleStopAlert={handleToggleStopAlert}
            />
          )}

          {section === 'maya' && (
            <MayaPortalView
              subTab={mayaTab}
              onSubTabChange={setMayaTab}
              timetable={state.timetable}
              onAddCourseSlot={handleAddCourseSlot}
              onRemoveCourseCode={handleRemoveCourseCode}
              fees={state.fees}
              onPayFee={handlePayFee}
              uploadedAidIds={state.uploadedAidIds}
              onUploadAidDoc={handleUploadAidDoc}
              onNotify={notify}
            />
          )}

          {section === 'helpdesk' && (
            <HelpdeskView
              tickets={state.tickets}
              onSubmitTicket={handleSubmitTicket}
              onOpenAssistant={handleOpenAssistant}
            />
          )}
        </main>
      </div>

      {/* Gemini AI Slide-over Drawer */}
      <AssistantDrawer
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        initialPrompt={assistantInitialPrompt}
        onClearInitialPrompt={() => setAssistantInitialPrompt(undefined)}
        onNavigate={handleNavigate}
        onPreviewMaterial={setPreviewMaterial}
      />

      {/* Material Preview Modal */}
      <MaterialPreviewModal
        material={previewMaterial}
        onClose={() => setPreviewMaterial(null)}
        onAskAi={(prompt) => handleOpenAssistant(prompt)}
        onDownload={(title) => notify(`Prepared "${title}" for offline study.`, 'success')}
      />

      {/* Quiet toast notice */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl shadow-lg border text-xs font-medium bg-white text-[#0F172A] border-[#E4E7EC] flex items-center gap-3"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              toast.tone === 'success'
                ? 'bg-emerald-600'
                : toast.tone === 'warning'
                ? 'bg-amber-600'
                : 'bg-[#12284C]'
            }`}
          />
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
