export type SectionId = 'overview' | 'spectrum' | 'touch' | 'maya' | 'helpdesk';

export type SpectrumSubTab = 'courses' | 'materials' | 'exams' | 'quiz';
export type MayaSubTab = 'timetable' | 'fees' | 'aid' | 'registration' | 'record';

export interface ToastNotice {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'warning';
}

export interface QuizStats {
  bestScore: number;
  bestTotal: number;
  totalAnswered: number;
  lastCourse: string;
}
