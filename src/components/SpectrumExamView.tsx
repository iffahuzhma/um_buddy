import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  COURSES,
  COURSE_MATERIALS,
  EXAMS,
  QUIZ_QUESTIONS,
  type CourseMaterial,
  type OccCode,
} from '../data/umData';
import type { QuizStats, SpectrumSubTab } from '../types';

interface SpectrumExamViewProps {
  subTab: SpectrumSubTab;
  onSubTabChange: (tab: SpectrumSubTab) => void;
  checkedInCourseCodes: string[];
  onCheckIn: (courseCode: string) => void;
  onOpenAssistant: (prompt?: string) => void;
  onPreviewMaterial: (material: CourseMaterial) => void;
  onNotify: (message: string, tone?: 'info' | 'success' | 'warning') => void;
  quizStats: QuizStats;
  onUpdateQuizStats: (score: number, total: number, course: string) => void;
  onOpenTimetable: () => void;
}

const SUB_TABS: { id: SpectrumSubTab; label: string }[] = [
  { id: 'courses', label: 'Courses & Attendance' },
  { id: 'materials', label: 'Materials Archive' },
  { id: 'exams', label: 'Exam Schedule' },
  { id: 'quiz', label: 'Revision Quiz' },
];

function daysUntil(dateIso: string): number {
  const now = new Date('2026-12-20T12:00:00');
  const target = new Date(`${dateIso}T09:00:00`);
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
}

export function SpectrumExamView({
  subTab,
  onSubTabChange,
  checkedInCourseCodes,
  onCheckIn,
  onOpenAssistant,
  onPreviewMaterial,
  onNotify,
  quizStats,
  onUpdateQuizStats,
  onOpenTimetable,
}: SpectrumExamViewProps) {
  const [occFilter, setOccFilter] = useState<'All' | OccCode>('All');
  const [codeInput, setCodeInput] = useState('');

  // Materials filter state
  const [materialSearch, setMaterialSearch] = useState('');
  const [materialType, setMaterialType] = useState<'All' | CourseMaterial['type']>('All');

  // Quiz state
  const [quizCourseFilter, setQuizCourseFilter] = useState<'All' | string>('All');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const filteredCourses = useMemo(
    () => (occFilter === 'All' ? COURSES : COURSES.filter((c) => c.occ === occFilter)),
    [occFilter]
  );

  const filteredMaterials = useMemo(() => {
    const q = materialSearch.trim().toLowerCase();
    return COURSE_MATERIALS.filter((m) => {
      if (occFilter !== 'All' && m.occ !== 'All' && m.occ !== occFilter) return false;
      if (materialType !== 'All' && m.type !== materialType) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.courseCode.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [occFilter, materialSearch, materialType]);

  const quizPool = useMemo(() => {
    if (quizCourseFilter === 'All') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.courseCode === quizCourseFilter);
  }, [quizCourseFilter]);

  const currentQuestion = quizPool[quizIndex] || null;

  function handleAttendanceSubmit(courseCode: string, expectedCode?: string) {
    if (expectedCode && codeInput.trim().toUpperCase() !== expectedCode.toUpperCase()) {
      onNotify(`Enter the live session code (${expectedCode}) to check in.`, 'warning');
      return;
    }
    onCheckIn(courseCode);
    setCodeInput('');
    onNotify(`Attendance recorded for ${courseCode}. Notification cleared.`, 'success');
  }

  function handleAnswer(optionIdx: number) {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    if (isCorrect) {
      setQuizScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  }

  function handleNextQuestion() {
    if (quizIndex + 1 >= quizPool.length) {
      setQuizFinished(true);
      onUpdateQuizStats(quizScore, quizPool.length, quizCourseFilter);
    } else {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    }
  }

  function resetQuiz(newFilter?: string) {
    if (newFilter !== undefined) setQuizCourseFilter(newFilter);
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setStreak(0);
    setQuizFinished(false);
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Academics · UM Spectrum & Exam</p>
          <h1 className="text-2xl font-semibold text-[#0F172A] mt-1">Courses, exams, and revision</h1>
          <p className="text-sm text-[#475569] mt-1">
            Organized by your OCC group with live attendance alerts and linked MAYA timetable access.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTimetable}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#12284C] bg-white border border-[#E4E7EC] hover:border-[#12284C]/35 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>View linked timetable</span>
        </button>
      </div>

      {/* Sub-navigation tabs + OCC filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4E7EC] pb-3">
        <div className="flex items-center gap-1 p-1 bg-[#EEF1F5] rounded-xl overflow-x-auto">
          {SUB_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSubTabChange(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === tab.id
                  ? 'bg-white text-[#12284C] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(subTab === 'courses' || subTab === 'materials') && (
          <div className="flex items-center gap-1 text-xs">
            <span className="text-[#64748B] mr-1">Group:</span>
            {(['All', 'OCC 1', 'OCC 2', 'OCC 3'] as const).map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => setOccFilter(occ)}
                className={`px-2.5 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  occFilter === occ
                    ? 'bg-[#12284C] text-white'
                    : 'text-[#475569] hover:bg-[#EEF1F5]'
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: Courses & Attendance */}
      {subTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCourses.map((course) => {
            const isCheckedIn = checkedInCourseCodes.includes(course.code);
            const attended = course.attendanceAttended + (isCheckedIn ? 1 : 0);
            const total = course.attendanceTotal;
            const pct = Math.round((attended / total) * 100);
            const isLow = pct < 80;

            return (
              <article
                key={course.code}
                className="bg-white border border-[#E4E7EC] rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#64748B] tabular-nums">
                        {course.code} · {course.occ} · {course.credits} credits
                      </p>
                      <h2 className="text-lg font-semibold text-[#0F172A] mt-0.5">{course.title}</h2>
                      <p className="text-xs text-[#475569] mt-1">
                        {course.lecturer} · {course.nextClass} · {course.venue}
                      </p>
                    </div>
                  </div>

                  {/* Attendance bar */}
                  <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#334155]">Attendance record</span>
                      <span
                        className={`font-mono font-semibold tabular-nums inline-flex items-center gap-1 ${
                          isLow ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {isLow && <AlertTriangle className="w-3.5 h-3.5" />}
                        {attended}/{total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isLow ? 'bg-amber-500' : 'bg-[#12284C]'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                    {isLow && (
                      <p className="text-xs text-amber-800">
                        Below the 80% threshold. Attend the next session to stay exam-eligible.
                      </p>
                    )}
                  </div>

                  {/* Live attendance window check-in */}
                  {course.attendanceWindowOpen && (
                    <div className="p-3.5 rounded-xl bg-[#FBF6EA] border border-[#E6D4A7]">
                      {isCheckedIn ? (
                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>You checked in for today’s {course.occ} lecture.</span>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#7A5610]">
                            <Bell className="w-3.5 h-3.5" />
                            <span>Live check-in open · Code: {course.attendanceCode}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={codeInput}
                              onChange={(e) => setCodeInput(e.target.value)}
                              placeholder={`Enter ${course.attendanceCode}`}
                              className="flex-1 h-9 px-3 text-xs font-mono bg-white border border-[#DEC993] rounded-lg focus:outline-none focus:border-[#12284C]"
                            />
                            <button
                              type="button"
                              onClick={() => handleAttendanceSubmit(course.code, course.attendanceCode)}
                              className="h-9 px-4 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Check in
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Latest announcement */}
                  {course.announcements[0] && (
                    <div className="pt-2">
                      <p className="text-xs font-medium text-[#64748B]">
                        Latest notice · {course.announcements[0].date}
                      </p>
                      <p className="text-sm font-medium text-[#1E293B] mt-1">
                        {course.announcements[0].title}
                      </p>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                        {course.announcements[0].body}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => {
                      setMaterialSearch(course.code);
                      onSubTabChange('materials');
                    }}
                    className="text-xs font-semibold text-[#12284C] hover:underline cursor-pointer"
                  >
                    View materials
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetQuiz(course.code);
                      onSubTabChange('quiz');
                    }}
                    className="text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    Practice quiz
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: Materials Archive */}
      {subTab === 'materials' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={materialSearch}
                onChange={(e) => setMaterialSearch(e.target.value)}
                placeholder="Filter by course, topic, or past year keyword..."
                className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-[#E4E7EC] rounded-xl focus:outline-none focus:border-[#12284C]"
              />
            </div>
            <select
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value as typeof materialType)}
              aria-label="Filter material type"
              className="h-11 px-4 text-sm bg-white border border-[#E4E7EC] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#12284C]"
            >
              <option value="All">All types</option>
              <option value="Lecture Notes">Lecture Notes</option>
              <option value="Past Year Paper">Past Year Paper</option>
              <option value="Lab Sheet">Lab Sheet</option>
              <option value="Tutorial">Tutorial</option>
              <option value="Rubric">Rubric</option>
            </select>
            <button
              type="button"
              onClick={() =>
                onOpenAssistant(
                  materialSearch.trim()
                    ? `Find study materials or past papers related to: ${materialSearch.trim()}`
                    : 'Find WIA1001 past year papers on Industry 5.0'
                )
              }
              className="h-11 px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Search with AI</span>
            </button>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-2xl divide-y divide-[#F1F5F9]">
            {filteredMaterials.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-[#475569]">No indexed materials matched that exact filter.</p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenAssistant(`Can you help me locate materials about "${materialSearch}"?`)
                  }
                  className="text-xs font-semibold text-[#12284C] hover:underline cursor-pointer"
                >
                  Ask UMBuddy AI instead
                </button>
              </div>
            ) : (
              filteredMaterials.map((mat) => (
                <div
                  key={mat.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:bg-[#FAFBFD] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <FileText className="w-5 h-5 text-[#12284C] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onPreviewMaterial(mat)}
                        className="text-sm font-semibold text-[#0F172A] hover:text-[#12284C] text-left cursor-pointer"
                      >
                        {mat.title}
                      </button>
                      <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                        {mat.courseCode} · {mat.occ} · {mat.type} · {mat.week} · {mat.fileSize}
                      </p>
                      <p className="text-xs text-[#475569] mt-1.5 leading-relaxed max-w-2xl">
                        {mat.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                    <button
                      type="button"
                      onClick={() => onPreviewMaterial(mat)}
                      className="px-3 py-1.5 text-xs font-medium text-[#12284C] bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E4E7EC] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onNotify(`Prepared "${mat.title}" for offline study.`, 'success')}
                      aria-label={`Download ${mat.title}`}
                      className="p-2 text-[#475569] hover:text-[#12284C] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Exam Schedule */}
      {subTab === 'exams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {EXAMS.map((exam) => {
            const left = daysUntil(exam.date);
            return (
              <div
                key={exam.id}
                className="bg-white border border-[#E4E7EC] rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-[#64748B] tabular-nums">
                        {exam.courseCode} · {exam.occ} · {exam.format}
                      </p>
                      <h3 className="text-base font-semibold text-[#0F172A] mt-0.5">{exam.courseTitle}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xl font-semibold text-[#12284C] tabular-nums">{left}</p>
                      <p className="text-[11px] text-[#64748B]">days left</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] space-y-1.5 text-xs text-[#475569]">
                    <p className="tabular-nums">
                      Date: <span className="font-medium text-[#0F172A]">{exam.date}</span> · {exam.time} ({exam.duration})
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      <span>
                        {exam.venue} · {exam.seat}
                      </span>
                    </p>
                  </div>

                  <p className="text-xs text-[#64748B] pt-1">
                    Key topics: {exam.topicsCovered.join(' · ')}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => onNotify(`Downloaded exam slip for ${exam.courseCode} (${exam.venue}).`, 'success')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12284C] hover:underline cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Exam slip</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetQuiz(exam.courseCode);
                      onSubTabChange('quiz');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    <span>Revise topic</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: Topic Revision Quiz Game */}
      {subTab === 'quiz' && (
        <div className="max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'WIA1001', 'WIA1003', 'WIX1002', 'WIX1001'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => resetQuiz(code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    quizCourseFilter === code
                      ? 'bg-[#12284C] text-white'
                      : 'bg-white border border-[#E4E7EC] text-[#475569] hover:border-[#12284C]/40'
                  }`}
                >
                  {code === 'All' ? 'All subjects' : code}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#64748B] tabular-nums">
              Streak: <span className="font-semibold text-[#0F172A]">{streak}</span>
              {quizStats.totalAnswered > 0 && (
                <>
                  {' '}
                  · Best: <span className="font-semibold text-[#0F172A]">{quizStats.bestScore}/{quizStats.bestTotal}</span>
                </>
              )}
            </div>
          </div>

          {quizFinished || !currentQuestion ? (
            <div className="bg-white border border-[#E4E7EC] rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#FBF6EA] border border-[#E6D4A7] flex items-center justify-center text-[#9A6F18]">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-semibold text-[#0F172A]">Revision round complete</h2>
                <p className="text-sm text-[#475569] tabular-nums">
                  You scored {quizScore} out of {quizPool.length} ({Math.round((quizScore / Math.max(1, quizPool.length)) * 100)}%).
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => resetQuiz()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Try again</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSubTabChange('materials')}
                  className="px-4 py-2 text-xs font-medium text-[#12284C] bg-[#F7F8FA] border border-[#E4E7EC] hover:bg-[#EEF2F6] rounded-lg transition-colors cursor-pointer"
                >
                  Review notes
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E4E7EC] rounded-2xl p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                  <span>
                    {currentQuestion.courseCode} · {currentQuestion.topic}
                  </span>
                  <span>
                    Question {quizIndex + 1} of {quizPool.length}
                  </span>
                </div>
                <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#12284C] rounded-full transition-all"
                    style={{ width: `${((quizIndex + 1) / quizPool.length) * 100}%` }}
                  />
                </div>
                <h2 className="text-lg font-semibold text-[#0F172A] pt-2 leading-snug">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const answered = selectedOption !== null;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isSelected = idx === selectedOption;

                  let classes =
                    'bg-[#F7F8FA] border-[#E4E7EC] text-[#1E293B] hover:border-[#12284C]/40 hover:bg-[#EEF2F6]';
                  if (answered) {
                    if (isCorrect) classes = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                    else if (isSelected) classes = 'bg-red-50 border-red-300 text-red-900';
                    else classes = 'bg-[#FAFBFD] border-[#E4E7EC] text-[#64748B] opacity-75';
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-colors flex items-start gap-3 ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      } ${classes}`}
                    >
                      <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="leading-relaxed">{option}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-3">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    {selectedOption === currentQuestion.correctIndex ? 'Correct answer' : 'Not quite right'}
                  </p>
                  <p className="text-sm text-[#475569] leading-relaxed">{currentQuestion.explanation}</p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>{quizIndex + 1 >= quizPool.length ? 'Finish round' : 'Next question'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
