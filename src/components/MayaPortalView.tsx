import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  FINANCIAL_AID_APPS,
  REGISTRATION_CATALOG,
  STUDENT_PROFILE,
  type FeeItem,
  type OccCode,
  type TimetableSlot,
} from '../data/umData';
import type { MayaSubTab } from '../types';

interface MayaPortalViewProps {
  subTab: MayaSubTab;
  onSubTabChange: (tab: MayaSubTab) => void;
  timetable: TimetableSlot[];
  onAddCourseSlot: (slot: TimetableSlot) => void;
  onRemoveCourseCode: (courseCode: string) => void;
  fees: FeeItem[];
  onPayFee: (feeId: string) => void;
  uploadedAidIds: string[];
  onUploadAidDoc: (aidId: string) => void;
  onNotify: (message: string, tone?: 'info' | 'success' | 'warning') => void;
}

const SUB_TABS: { id: MayaSubTab; label: string }[] = [
  { id: 'timetable', label: 'Timetable' },
  { id: 'fees', label: 'Fees & Payments' },
  { id: 'aid', label: 'Financial Aid' },
  { id: 'registration', label: 'Course Registration' },
  { id: 'record', label: 'Academic Record' },
];

const DAYS: TimetableSlot['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];

function downloadIcs(slots: TimetableSlot[]) {
  const dayMap: Record<TimetableSlot['day'], string> = {
    Mon: 'MO',
    Tue: 'TU',
    Wed: 'WE',
    Thu: 'TH',
    Fri: 'FR',
  };
  const dateMap: Record<TimetableSlot['day'], string> = {
    Mon: '20261221',
    Tue: '20261222',
    Wed: '20261223',
    Thu: '20261224',
    Fri: '20261225',
  };
  const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UMBuddy//MAYA Linked Timetable//EN',
    ...slots.flatMap((s) => [
      'BEGIN:VEVENT',
      `SUMMARY:${s.courseCode} ${s.type} (${s.occ})`,
      `LOCATION:${s.venue}`,
      `DESCRIPTION:${s.courseTitle} — ${s.lecturer}`,
      `DTSTART:${dateMap[s.day]}T${pad(s.startHour)}0000`,
      `DTEND:${dateMap[s.day]}T${pad(s.startHour + s.durationHours)}0000`,
      `RRULE:FREQ=WEEKLY;BYDAY=${dayMap[s.day]};COUNT=14`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'UMBuddy-MAYA-Timetable.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function findClash(
  existing: TimetableSlot[],
  day: TimetableSlot['day'],
  startHour: number,
  durationHours: number
): TimetableSlot | undefined {
  return existing.find(
    (s) =>
      s.day === day &&
      startHour < s.startHour + s.durationHours &&
      startHour + durationHours > s.startHour
  );
}

export function MayaPortalView({
  subTab,
  onSubTabChange,
  timetable,
  onAddCourseSlot,
  onRemoveCourseCode,
  fees,
  onPayFee,
  uploadedAidIds,
  onUploadAidDoc,
  onNotify,
}: MayaPortalViewProps) {
  const [revealGrades, setRevealGrades] = useState(false);

  const outstandingTotal = fees
    .filter((f) => f.status !== 'Paid')
    .reduce((sum, f) => sum + f.amountRm, 0);

  const registeredCodes = Array.from(new Set(timetable.map((t) => t.courseCode)));

  function handleRegister(
    code: string,
    title: string,
    opt: {
      occ: OccCode;
      day: TimetableSlot['day'];
      startHour: number;
      durationHours: number;
      venue: string;
      lecturer: string;
    }
  ) {
    const clash = findClash(timetable, opt.day, opt.startHour, opt.durationHours);
    if (clash) {
      onNotify(
        `Timetable clash detected with ${clash.courseCode} (${clash.day} ${clash.startHour}:00). Choose another OCC.`,
        'warning'
      );
      return;
    }
    onAddCourseSlot({
      id: `reg-${code}-${opt.occ}`,
      courseCode: code,
      courseTitle: title,
      occ: opt.occ,
      type: 'Lecture',
      day: opt.day,
      startHour: opt.startHour,
      durationHours: opt.durationHours,
      venue: opt.venue,
      lecturer: opt.lecturer,
      color: '#334155',
    });
    onNotify(`Registered ${code} (${opt.occ}) and synced to Spectrum & Timetable.`, 'success');
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Administration · UM Maya</p>
          <h1 className="text-2xl font-semibold text-[#0F172A] mt-1">Timetable, fees, and student records</h1>
          <p className="text-sm text-[#475569] mt-1">
            Centralised formal services synced directly with your Spectrum courses.
          </p>
        </div>

        {subTab === 'timetable' && (
          <button
            type="button"
            onClick={() => {
              downloadIcs(timetable);
              onNotify('Downloaded UMBuddy-MAYA-Timetable.ics for your calendar app.', 'success');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .ics</span>
          </button>
        )}
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#EEF1F5] rounded-xl overflow-x-auto w-fit max-w-full">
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

      {/* TAB 1: Linked Weekly Timetable */}
      {subTab === 'timetable' && (
        <div className="bg-white border border-[#E4E7EC] rounded-2xl p-5 overflow-x-auto">
          <div className="min-w-[740px]">
            <div className="grid grid-cols-6 border-b border-[#E4E7EC] pb-3 text-xs font-semibold text-[#475569]">
              <div className="pl-2">Time</div>
              {DAYS.map((day) => (
                <div key={day} className="text-center">
                  {day}
                </div>
              ))}
            </div>

            <div className="relative">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="grid grid-cols-6 border-b border-[#F1F5F9] last:border-b-0 h-[62px]"
                >
                  <div className="pl-2 pt-2 text-xs font-mono text-[#64748B] tabular-nums">
                    {String(hour).padStart(2, '0')}:00
                  </div>
                  {DAYS.map((day) => {
                    const slotStarting = timetable.find((s) => s.day === day && s.startHour === hour);
                    return (
                      <div key={day} className="relative px-1 py-1">
                        {slotStarting && (
                          <div
                            className="absolute inset-x-1 top-1 z-10 rounded-xl p-2.5 text-white flex flex-col justify-between overflow-hidden"
                            style={{
                              height: `${slotStarting.durationHours * 62 - 8}px`,
                              backgroundColor: slotStarting.color,
                            }}
                          >
                            <div>
                              <p className="text-xs font-semibold leading-tight">
                                {slotStarting.courseCode}
                              </p>
                              <p className="text-[11px] text-white/85 mt-0.5 truncate">
                                {slotStarting.type} · {slotStarting.occ}
                              </p>
                            </div>
                            <p className="text-[10px] text-white/80 truncate">{slotStarting.venue}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-[#64748B] mt-4">
            Automatically linked across UM Spectrum, Exam reminders, and mobile calendar exports.
          </p>
        </div>
      )}

      {/* TAB 2: Fees & Payments */}
      {subTab === 'fees' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E4E7EC] rounded-2xl p-5">
              <p className="text-xs text-[#64748B]">Due soon & upcoming balance</p>
              <p className="text-2xl font-semibold text-[#0F172A] font-mono tabular-nums mt-1">
                RM {outstandingTotal.toFixed(2)}
              </p>
            </div>
            <div className="bg-white border border-[#E4E7EC] rounded-2xl p-5">
              <p className="text-xs text-[#64748B]">Completed payments (this session)</p>
              <p className="text-2xl font-semibold text-[#0F172A] font-mono tabular-nums mt-1">
                RM{' '}
                {fees
                  .filter((f) => f.status === 'Paid')
                  .reduce((sum, f) => sum + f.amountRm, 0)
                  .toFixed(2)}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#E4E7EC] text-xs font-medium text-[#64748B]">
                    <th className="py-3.5 px-5">Description</th>
                    <th className="py-3.5 px-4">Due Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Amount</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-sm">
                  {fees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-[#FAFBFD] transition-colors">
                      <td className="py-4 px-5">
                        <p className="font-medium text-[#0F172A]">{fee.title}</p>
                        <p className="text-xs text-[#64748B] mt-0.5">{fee.semester}</p>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#475569] tabular-nums">{fee.dueDate}</td>
                      <td className="py-4 px-4 text-xs font-medium">
                        <span
                          className={
                            fee.status === 'Paid'
                              ? 'text-emerald-700'
                              : fee.status === 'Due Soon'
                              ? 'text-amber-700'
                              : 'text-[#475569]'
                          }
                        >
                          {fee.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#0F172A]">
                        RM {fee.amountRm.toFixed(2)}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {fee.status === 'Paid' ? (
                          <button
                            type="button"
                            onClick={() =>
                              onNotify(`Receipt ${fee.receiptNo || 'verified'} downloaded.`, 'info')
                            }
                            className="text-xs font-medium text-[#475569] hover:text-[#12284C] cursor-pointer"
                          >
                            Receipt
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onPayFee(fee.id)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Pay via FPX
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Financial Assistance */}
      {subTab === 'aid' && (
        <div className="space-y-4">
          {FINANCIAL_AID_APPS.map((app) => {
            const uploaded = uploadedAidIds.includes(app.id);
            const effectiveStatus = uploaded ? 'Under Review' : app.status;
            return (
              <div
                key={app.id}
                className="bg-white border border-[#E4E7EC] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {app.provider} · Submitted {app.submittedDate}
                  </p>
                  <h2 className="text-base font-semibold text-[#0F172A]">{app.program}</h2>
                  <p className="text-sm text-[#475569]">
                    {uploaded
                      ? 'Supporting document received. Waiting for bursary verification.'
                      : app.nextStep}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <p className="text-sm font-mono font-semibold text-[#0F172A] tabular-nums">
                    {app.amountLabel}
                  </p>
                  <p
                    className={`text-xs font-medium inline-flex items-center gap-1 ${
                      effectiveStatus === 'Approved'
                        ? 'text-emerald-700'
                        : effectiveStatus === 'Action Needed'
                        ? 'text-amber-700'
                        : 'text-[#475569]'
                    }`}
                  >
                    {effectiveStatus === 'Approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {effectiveStatus === 'Action Needed' && <AlertTriangle className="w-3.5 h-3.5" />}
                    <span>{effectiveStatus}</span>
                  </p>
                  {effectiveStatus === 'Action Needed' && (
                    <button
                      type="button"
                      onClick={() => onUploadAidDoc(app.id)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload document</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: Course Registration with OCC Clash Detection */}
      {subTab === 'registration' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Open add/drop window</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                UMBuddy checks your linked timetable automatically to prevent OCC clashes.
              </p>
            </div>
            <p className="text-xs font-mono text-[#0F172A] tabular-nums">
              {registeredCodes.length} courses enrolled
            </p>
          </div>

          <div className="space-y-4">
            {REGISTRATION_CATALOG.map((course) => {
              const isEnrolled = registeredCodes.includes(course.code);
              return (
                <div
                  key={course.code}
                  className="bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {course.code} · {course.credits} credits
                      </p>
                      <h3 className="text-base font-semibold text-[#0F172A] mt-0.5">{course.title}</h3>
                    </div>
                    {isEnrolled && (
                      <button
                        type="button"
                        onClick={() => {
                          onRemoveCourseCode(course.code);
                          onNotify(`Dropped ${course.code} from your timetable.`, 'info');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Drop</span>
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-[#F1F5F9]">
                    {course.occOptions.map((opt) => {
                      const clash = !isEnrolled
                        ? findClash(timetable, opt.day, opt.startHour, opt.durationHours)
                        : undefined;
                      return (
                        <div
                          key={opt.occ}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-[#0F172A] tabular-nums">
                              {opt.occ} · {opt.day}, {opt.startHour}:00–{opt.startHour + opt.durationHours}:00 · {opt.venue}
                            </p>
                            <p className="text-xs text-[#64748B] tabular-nums">
                              {opt.lecturer} · {opt.seatsLeft}/{opt.totalSeats} seats left
                            </p>
                            {clash && (
                              <p className="text-xs text-amber-800 flex items-center gap-1 pt-0.5">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>Clashes with {clash.courseCode} ({clash.occ})</span>
                              </p>
                            )}
                          </div>
                          {!isEnrolled && (
                            <button
                              type="button"
                              onClick={() => handleRegister(course.code, course.title, opt)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                clash
                                  ? 'bg-[#F7F8FA] text-[#64748B] border border-[#E4E7EC]'
                                  : 'bg-[#12284C] text-white hover:bg-[#0D1E3A]'
                              }`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add {opt.occ}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: Opt-in Academic Record (CGPA intentionally tucked behind privacy toggle) */}
      {subTab === 'record' && (
        <div className="max-w-2xl bg-white border border-[#E4E7EC] rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0F172A]">Official academic record</h2>
              <p className="text-sm text-[#475569] mt-1">
                Grades and CGPA stay hidden by default to keep your daily dashboard calm and pressure-free.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRevealGrades((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#12284C] bg-[#F7F8FA] border border-[#E4E7EC] hover:bg-[#EEF2F6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {revealGrades ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{revealGrades ? 'Hide grades' : 'Show grades'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#F1F5F9]">
            <div>
              <p className="text-xs text-[#64748B]">Cumulative GPA</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] mt-1">
                {revealGrades ? STUDENT_PROFILE.academicRecord.cgpa : '•.••'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Latest GPA</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] mt-1">
                {revealGrades ? STUDENT_PROFILE.academicRecord.currentGpa : '•.••'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Credits completed</p>
              <p className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] mt-1">
                {STUDENT_PROFILE.academicRecord.creditsEarned}/{STUDENT_PROFILE.academicRecord.creditsTotal}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] text-xs text-[#475569] space-y-1">
            <p>
              Programme: <strong className="text-[#0F172A]">{STUDENT_PROFILE.program}</strong>
            </p>
            <p>
              Standing:{' '}
              <strong className="text-[#0F172A]">
                {revealGrades ? STUDENT_PROFILE.academicRecord.standing : 'Hidden — reveal to view'}
              </strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
