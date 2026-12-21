export type OccCode = 'OCC 1' | 'OCC 2' | 'OCC 3';

export interface CourseMaterial {
  id: string;
  courseCode: string;
  occ: OccCode | 'All';
  title: string;
  type: 'Lecture Notes' | 'Past Year Paper' | 'Lab Sheet' | 'Tutorial' | 'Rubric';
  week: string;
  semester: string;
  summary: string;
  tags: string[];
  fileSize: string;
  updatedAt: string;
}

export interface Course {
  code: string;
  title: string;
  credits: number;
  occ: OccCode;
  lecturer: string;
  email: string;
  nextClass: string;
  venue: string;
  attendanceAttended: number;
  attendanceTotal: number;
  attendanceWindowOpen?: boolean;
  attendanceCode?: string;
  accentColor: string;
  announcements: {
    id: string;
    date: string;
    title: string;
    body: string;
  }[];
}

export interface TimetableSlot {
  id: string;
  courseCode: string;
  courseTitle: string;
  occ: OccCode;
  type: 'Lecture' | 'Tutorial' | 'Lab';
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
  startHour: number; // e.g., 9 or 14.5
  durationHours: number;
  venue: string;
  lecturer: string;
  color: string;
}

export interface ExamItem {
  id: string;
  courseCode: string;
  courseTitle: string;
  occ: OccCode;
  date: string; // ISO date
  time: string;
  duration: string;
  venue: string;
  seat: string;
  format: 'Physical' | 'Open Book' | 'Hybrid';
  topicsCovered: string[];
}

export interface ReminderItem {
  id: string;
  title: string;
  source: 'Spectrum' | 'Exam' | 'Maya' | 'Touch';
  courseCode?: string;
  dueLabel: string;
  priority: 'high' | 'medium' | 'low';
  done: boolean;
}

export interface QuizQuestion {
  id: string;
  courseCode: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BusStop {
  id: string;
  name: string;
  shortName: string;
  x: number;
  y: number;
}

export interface BusRoute {
  id: 'A' | 'B' | 'C' | 'E';
  name: string;
  description: string;
  color: string;
  frequencyMin: number;
  operatingHours: string;
  stopIds: string[];
  crowdLevel: 'Low' | 'Moderate' | 'Busy';
  electricFleet: boolean;
  activeBuses: {
    id: string;
    plate: string;
    progress: number; // 0 to 1 along loop
    speed: number; // progress delta per tick
    passengers: number;
    capacity: number;
  }[];
}

export interface FeeItem {
  id: string;
  title: string;
  semester: string;
  amountRm: number;
  dueDate: string;
  status: 'Paid' | 'Due Soon' | 'Upcoming';
  receiptNo?: string;
}

export interface FinancialAidApp {
  id: string;
  program: string;
  provider: string;
  amountLabel: string;
  submittedDate: string;
  status: 'Approved' | 'Under Review' | 'Action Needed';
  nextStep: string;
}

export interface RegistrationCourse {
  code: string;
  title: string;
  credits: number;
  occOptions: {
    occ: OccCode;
    day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
    startHour: number;
    durationHours: number;
    venue: string;
    seatsLeft: number;
    totalSeats: number;
    lecturer: string;
  }[];
}

export interface HelpdeskTicket {
  id: string;
  category: 'IT & Spectrum' | 'Academic & Maya' | 'Fees & Aid' | 'Campus Shuttle';
  subject: string;
  description: string;
  createdAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  response?: string;
}

export interface HelpdeskFaq {
  id: string;
  category: 'IT & Spectrum' | 'Academic & Maya' | 'Fees & Aid' | 'Campus Shuttle';
  question: string;
  answer: string;
}

export const STUDENT_PROFILE = {
  name: 'Aisha Rahman',
  shortName: 'Aisha',
  matricNo: '24040360',
  email: '24040360@siswa.um.edu.my',
  faculty: 'Faculty of Computer Science & Information Technology',
  facultyShort: 'FSKTM',
  program: 'Bachelor of Computer Science (Information Systems)',
  year: 'Year 1',
  semesterLabel: 'Sem 1, 2026/2027',
  currentWeek: 'Week 11',
  defaultOcc: 'OCC 2' as OccCode,
  college: 'Kolej Kediaman Ke-12 (KK12)',
  academicRecord: {
    cgpa: '3.74',
    currentGpa: '3.81',
    creditsEarned: 36,
    creditsTotal: 120,
    standing: 'Good Standing — Dean’s List Track',
  },
};

export const COURSES: Course[] = [
  {
    code: 'WIA1001',
    title: 'Information Systems',
    credits: 3,
    occ: 'OCC 2',
    lecturer: 'Dr. Nurul Hidayah',
    email: 'nurul.h@um.edu.my',
    nextClass: 'Today, 2:00 PM',
    venue: 'DK2, FSKTM',
    attendanceAttended: 10,
    attendanceTotal: 11,
    attendanceWindowOpen: true,
    attendanceCode: 'IS5-842',
    accentColor: '#12284C',
    announcements: [
      {
        id: 'a1',
        date: '19 Dec 2026',
        title: 'Week 13 Group Project Submission Reminder',
        body: 'Upload your pitching video (max 5 minutes), slide deck (max 15 slides with prototype link on the last slide), and compulsory peer assessment form to SPECTRUM.',
      },
      {
        id: 'a2',
        date: '16 Dec 2026',
        title: 'Industry 5.0 Case Study Readings Uploaded',
        body: 'Please review Breque et al. (2021) focusing on human-centricity, sustainability, and resilience before Thursday’s tutorial.',
      },
    ],
  },
  {
    code: 'WIX1002',
    title: 'Fundamentals of Programming',
    credits: 5,
    occ: 'OCC 1',
    lecturer: 'Assoc. Prof. Tan Wei Ming',
    email: 'wmtan@um.edu.my',
    nextClass: 'Tomorrow, 10:00 AM',
    venue: 'Makmal Mikro 3, FSKTM',
    attendanceAttended: 14,
    attendanceTotal: 18,
    attendanceWindowOpen: false,
    accentColor: '#2563EB',
    announcements: [
      {
        id: 'a3',
        date: '18 Dec 2026',
        title: 'Lab Test 2 — Arrays & File I/O',
        body: 'Bring your matric card. OCC 1 session runs from 10:00 AM to 12:00 PM inside Makmal Mikro 3.',
      },
    ],
  },
  {
    code: 'WIA1003',
    title: 'Computer System Architecture',
    credits: 3,
    occ: 'OCC 2',
    lecturer: 'Dr. Mohd Faizal',
    email: 'faizal.m@um.edu.my',
    nextClass: 'Wed, 9:00 AM',
    venue: 'DK1, FSKTM',
    attendanceAttended: 9,
    attendanceTotal: 10,
    attendanceWindowOpen: false,
    accentColor: '#0F766E',
    announcements: [
      {
        id: 'a4',
        date: '15 Dec 2026',
        title: 'Tutorial 7 Solution Sheet Available',
        body: 'Pipeline hazards and cache mapping solutions have been added under Week 10 materials.',
      },
    ],
  },
  {
    code: 'WIX1001',
    title: 'Computing Mathematics I',
    credits: 3,
    occ: 'OCC 3',
    lecturer: 'Dr. Priya Subramaniam',
    email: 'priya.s@um.edu.my',
    nextClass: 'Thu, 11:00 AM',
    venue: 'Bilik Kuliah 4, FSKTM',
    attendanceAttended: 8,
    attendanceTotal: 10,
    attendanceWindowOpen: false,
    accentColor: '#B78A28',
    announcements: [
      {
        id: 'a5',
        date: '14 Dec 2026',
        title: 'Revision Clinic for Discrete Proofs',
        body: 'Optional Q&A clinic this Friday at 3:00 PM covering induction, sets, and graph theory.',
      },
    ],
  },
];

export const COURSE_MATERIALS: CourseMaterial[] = [
  {
    id: 'm1',
    courseCode: 'WIA1001',
    occ: 'OCC 2',
    title: 'Industry 5.0 Pillars — Lecture Slides',
    type: 'Lecture Notes',
    week: 'Week 8',
    semester: 'Sem 1 2026/2027',
    summary: 'Covers human-centricity, sustainability, and resilience compared with Industry 4.0 automation, citing Breque et al. (2021).',
    tags: ['industry 5.0', 'ir5.0', 'human-centricity', 'sustainability', 'resilience', 'slides'],
    fileSize: '3.4 MB',
    updatedAt: '02 Dec 2026',
  },
  {
    id: 'm2',
    courseCode: 'WIA1001',
    occ: 'All',
    title: 'Past Year Final Exam Paper (2024/2025)',
    type: 'Past Year Paper',
    week: 'Exam Archive',
    semester: 'Sem 1 2024/2025',
    summary: 'Full final examination paper covering SDLC, Design Thinking, cloud architecture, and IS strategic alignment with marking guide.',
    tags: ['past year', 'exam', 'final', 'sdlc', 'design thinking', 'cloud', 'archive'],
    fileSize: '1.8 MB',
    updatedAt: '12 Oct 2026',
  },
  {
    id: 'm3',
    courseCode: 'WIA1001',
    occ: 'All',
    title: 'Past Year Final Exam Paper (2025/2026)',
    type: 'Past Year Paper',
    week: 'Exam Archive',
    semester: 'Sem 1 2025/2026',
    summary: 'Includes scenario-based questions on Industry 5.0 information systems, system architecture layering, and stakeholder evaluation.',
    tags: ['past year', 'exam', 'industry 5.0', 'architecture', 'rubric', 'archive'],
    fileSize: '2.1 MB',
    updatedAt: '14 Oct 2026',
  },
  {
    id: 'm4',
    courseCode: 'WIA1001',
    occ: 'OCC 2',
    title: 'Design Thinking & Innovation Methodologies',
    type: 'Lecture Notes',
    week: 'Week 6',
    semester: 'Sem 1 2026/2027',
    summary: 'Compares Design Thinking (Empathise, Define, Ideate, Prototype, Test), Agile, Six Sigma, and GIMM for information systems projects.',
    tags: ['design thinking', 'agile', 'six sigma', 'gimm', 'methodology', 'notes'],
    fileSize: '2.9 MB',
    updatedAt: '19 Nov 2026',
  },
  {
    id: 'm5',
    courseCode: 'WIA1001',
    occ: 'All',
    title: 'Group Project Marking Scheme & FAQ',
    type: 'Rubric',
    week: 'Week 13',
    semester: 'Sem 1 2026/2027',
    summary: 'Detailed rubric: Content (55), Presentation (15), Team Work Skills (20), Q&A Session (10). Covers IR5.0 pillars and architecture diagram requirements.',
    tags: ['rubric', 'marking scheme', 'group project', 'week 13', 'faq'],
    fileSize: '640 KB',
    updatedAt: '05 Nov 2026',
  },
  {
    id: 'm6',
    courseCode: 'WIX1002',
    occ: 'OCC 1',
    title: 'Past Year Paper — Java & OOP Basics (2025/2026)',
    type: 'Past Year Paper',
    week: 'Exam Archive',
    semester: 'Sem 1 2025/2026',
    summary: 'Structured programming questions focusing on loops, 2D arrays, exception handling, and file reading/writing in Java.',
    tags: ['past year', 'java', 'arrays', 'file io', 'oop', 'exam'],
    fileSize: '1.5 MB',
    updatedAt: '28 Nov 2026',
  },
  {
    id: 'm7',
    courseCode: 'WIX1002',
    occ: 'OCC 1',
    title: 'Lab Sheet 8 — Exception Handling & Streams',
    type: 'Lab Sheet',
    week: 'Week 10',
    semester: 'Sem 1 2026/2027',
    summary: 'Hands-on exercises for try-catch blocks, BufferedReader, PrintWriter, and CSV parsing for student records.',
    tags: ['lab', 'java', 'exceptions', 'streams', 'file io'],
    fileSize: '890 KB',
    updatedAt: '11 Dec 2026',
  },
  {
    id: 'm8',
    courseCode: 'WIA1003',
    occ: 'OCC 2',
    title: 'CPU Pipelining & Cache Mapping Summary',
    type: 'Lecture Notes',
    week: 'Week 9',
    semester: 'Sem 1 2026/2027',
    summary: 'Visual guide to 5-stage RISC pipeline hazards, forwarding, direct-mapped vs. set-associative cache formulas.',
    tags: ['cpu', 'pipeline', 'cache', 'memory', 'architecture', 'notes'],
    fileSize: '4.1 MB',
    updatedAt: '06 Dec 2026',
  },
  {
    id: 'm9',
    courseCode: 'WIA1003',
    occ: 'All',
    title: 'Past Year Paper — Computer Architecture (2024/2025)',
    type: 'Past Year Paper',
    week: 'Exam Archive',
    semester: 'Sem 1 2024/2025',
    summary: 'Binary arithmetic, Karnaugh maps, Boolean simplification, MIPS instruction formats, and memory hierarchy problems.',
    tags: ['past year', 'exam', 'boolean', 'k-map', 'mips', 'architecture'],
    fileSize: '1.7 MB',
    updatedAt: '19 Oct 2026',
  },
  {
    id: 'm10',
    courseCode: 'WIX1001',
    occ: 'OCC 3',
    title: 'Tutorial 6 — Mathematical Induction & Graphs',
    type: 'Tutorial',
    week: 'Week 9',
    semester: 'Sem 1 2026/2027',
    summary: 'Worked solutions on weak/strong induction, Euler paths, shortest path basics, and tree traversal definitions.',
    tags: ['tutorial', 'induction', 'graph theory', 'discrete math', 'solutions'],
    fileSize: '1.2 MB',
    updatedAt: '04 Dec 2026',
  },
  {
    id: 'm11',
    courseCode: 'WIX1001',
    occ: 'All',
    title: 'Past Year Paper — Computing Maths I (2025/2026)',
    type: 'Past Year Paper',
    week: 'Exam Archive',
    semester: 'Sem 1 2025/2026',
    summary: 'Logic truth tables, modular arithmetic, matrices, combinatorics, and recurrence relations with answer keys.',
    tags: ['past year', 'exam', 'logic', 'matrices', 'combinatorics', 'math'],
    fileSize: '1.9 MB',
    updatedAt: '22 Oct 2026',
  },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  {
    id: 't1',
    courseCode: 'WIA1001',
    courseTitle: 'Information Systems',
    occ: 'OCC 2',
    type: 'Lecture',
    day: 'Mon',
    startHour: 14,
    durationHours: 2,
    venue: 'DK2, FSKTM',
    lecturer: 'Dr. Nurul Hidayah',
    color: '#12284C',
  },
  {
    id: 't2',
    courseCode: 'WIX1002',
    courseTitle: 'Fundamentals of Programming',
    occ: 'OCC 1',
    type: 'Lab',
    day: 'Tue',
    startHour: 10,
    durationHours: 2,
    venue: 'Makmal Mikro 3',
    lecturer: 'Assoc. Prof. Tan Wei Ming',
    color: '#2563EB',
  },
  {
    id: 't3',
    courseCode: 'WIA1003',
    courseTitle: 'Computer System Architecture',
    occ: 'OCC 2',
    type: 'Lecture',
    day: 'Wed',
    startHour: 9,
    durationHours: 2,
    venue: 'DK1, FSKTM',
    lecturer: 'Dr. Mohd Faizal',
    color: '#0F766E',
  },
  {
    id: 't4',
    courseCode: 'WIA1001',
    courseTitle: 'Information Systems',
    occ: 'OCC 2',
    type: 'Tutorial',
    day: 'Thu',
    startHour: 14,
    durationHours: 1,
    venue: 'BK2, FSKTM',
    lecturer: 'Dr. Nurul Hidayah',
    color: '#12284C',
  },
  {
    id: 't5',
    courseCode: 'WIX1001',
    courseTitle: 'Computing Mathematics I',
    occ: 'OCC 3',
    type: 'Lecture',
    day: 'Thu',
    startHour: 11,
    durationHours: 2,
    venue: 'BK4, FSKTM',
    lecturer: 'Dr. Priya Subramaniam',
    color: '#B78A28',
  },
  {
    id: 't6',
    courseCode: 'WIX1002',
    courseTitle: 'Fundamentals of Programming',
    occ: 'OCC 1',
    type: 'Lecture',
    day: 'Fri',
    startHour: 9,
    durationHours: 2,
    venue: 'DK1, FSKTM',
    lecturer: 'Assoc. Prof. Tan Wei Ming',
    color: '#2563EB',
  },
];

export const EXAMS: ExamItem[] = [
  {
    id: 'e1',
    courseCode: 'WIA1001',
    courseTitle: 'Information Systems',
    occ: 'OCC 2',
    date: '2027-01-11',
    time: '09:00 AM',
    duration: '2 hrs',
    venue: 'Dewan Tunku Canselor (DTC)',
    seat: 'Zone B · Row 6 · Seat 14',
    format: 'Physical',
    topicsCovered: ['Industry 5.0', 'Design Thinking', 'System Architecture', 'Cloud & AI Ethics'],
  },
  {
    id: 'e2',
    courseCode: 'WIX1002',
    courseTitle: 'Fundamentals of Programming',
    occ: 'OCC 1',
    date: '2027-01-14',
    time: '02:30 PM',
    duration: '3 hrs',
    venue: 'Exam Hall 2, Blok C',
    seat: 'Zone A · Row 3 · Seat 09',
    format: 'Physical',
    topicsCovered: ['OOP', 'Arrays & Strings', 'File I/O', 'Exception Handling'],
  },
  {
    id: 'e3',
    courseCode: 'WIA1003',
    courseTitle: 'Computer System Architecture',
    occ: 'OCC 2',
    date: '2027-01-18',
    time: '09:00 AM',
    duration: '2 hrs',
    venue: 'Dewan Tunku Canselor (DTC)',
    seat: 'Zone D · Row 11 · Seat 22',
    format: 'Physical',
    topicsCovered: ['Boolean Logic', 'Cache Memory', 'Pipelining', 'Instruction Cycles'],
  },
  {
    id: 'e4',
    courseCode: 'WIX1001',
    courseTitle: 'Computing Mathematics I',
    occ: 'OCC 3',
    date: '2027-01-21',
    time: '02:30 PM',
    duration: '2 hrs',
    venue: 'Exam Hall 1, Blok B',
    seat: 'Zone C · Row 5 · Seat 04',
    format: 'Open Book',
    topicsCovered: ['Logic & Proofs', 'Set Theory', 'Graph Theory', 'Matrices'],
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'r1',
    title: 'Sign WIA1001 OCC 2 live attendance window (Code: IS5-842)',
    source: 'Spectrum',
    courseCode: 'WIA1001',
    dueLabel: 'Open now · closes 2:20 PM',
    priority: 'high',
    done: false,
  },
  {
    id: 'r2',
    title: 'Review WIX1002 attendance — currently at 78% (below 80% threshold)',
    source: 'Spectrum',
    courseCode: 'WIX1002',
    dueLabel: 'Action recommended',
    priority: 'high',
    done: false,
  },
  {
    id: 'r3',
    title: 'Upload WIA1001 pitching video, slides & peer assessment',
    source: 'Spectrum',
    courseCode: 'WIA1001',
    dueLabel: 'Due Week 13 · 02 Jan',
    priority: 'medium',
    done: false,
  },
  {
    id: 'r4',
    title: 'Complete Zakat UM student aid supporting document',
    source: 'Maya',
    dueLabel: 'Due 28 Dec 2026',
    priority: 'medium',
    done: false,
  },
  {
    id: 'r5',
    title: 'Download DTC exam slip for WIA1001 Final Exam',
    source: 'Exam',
    courseCode: 'WIA1001',
    dueLabel: 'Exam 11 Jan 2027',
    priority: 'low',
    done: true,
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    courseCode: 'WIA1001',
    topic: 'Industry 5.0',
    question: 'Which three core pillars distinguish Industry 5.0 from Industry 4.0 according to Breque et al. (2021)?',
    options: [
      'Speed, automation, and cost minimization',
      'Human-centricity, sustainability, and resilience',
      'Blockchain, virtual reality, and quantum speed',
      'Centralization, standardization, and surveillance',
    ],
    correctIndex: 1,
    explanation: 'Industry 5.0 complements technological progress with human-centricity (empowering people), sustainability (reducing environmental impact), and resilience (adapting to disruptions).',
  },
  {
    id: 'q2',
    courseCode: 'WIA1001',
    topic: 'Design Thinking',
    question: 'What is the correct sequence of stages in the Design Thinking methodology?',
    options: [
      'Ideate → Test → Empathise → Define → Prototype',
      'Define → Empathise → Prototype → Ideate → Test',
      'Empathise → Define → Ideate → Prototype → Test',
      'Plan → Code → Audit → Deploy → Maintain',
    ],
    correctIndex: 2,
    explanation: 'Design Thinking begins by understanding users (Empathise), framing the real problem (Define), generating ideas (Ideate), building mockups (Prototype), and validating with users (Test).',
  },
  {
    id: 'q3',
    courseCode: 'WIA1001',
    topic: 'System Architecture',
    question: 'In UMBuddy’s architecture, which component routes requests from the Web Portal and Mobile App to Spectrum, Maya, Touch, and Exam services?',
    options: [
      'File Storage Bucket',
      'API Gateway',
      'Message Queue Dead-letter Store',
      'Browser LocalStorage',
    ],
    correctIndex: 1,
    explanation: 'An API Gateway acts as the unified entry point for client apps, enforcing authentication and routing calls cleanly to Academic, Student Services, Campus, Notification, and AI services.',
  },
  {
    id: 'q4',
    courseCode: 'WIA1001',
    topic: 'Industry 5.0',
    question: 'How does live campus shuttle tracking with crowd-level awareness best support the Sustainability pillar?',
    options: [
      'By printing paper bus timetables daily',
      'By encouraging shared electric shuttle use and minimizing idle waiting/trips',
      'By disabling mobile notifications during peak hours',
      'By replacing all lecturers with recorded videos',
    ],
    correctIndex: 1,
    explanation: 'Accurate ETAs and load balancing reduce wasted fuel, private car reliance inside campus, and idle shuttle emissions.',
  },
  {
    id: 'q5',
    courseCode: 'WIA1003',
    topic: 'Memory & Cache',
    question: 'Why does a CPU use L1 and L2 cache memory between registers and main RAM?',
    options: [
      'To permanently store student PDFs offline',
      'To exploit locality of reference and reduce average memory access latency',
      'To increase motherboard physical width',
      'To convert decimal numbers directly to ASCII',
    ],
    correctIndex: 1,
    explanation: 'Fast SRAM caches hold recently and frequently accessed instructions/data closer to the CPU, exploiting temporal and spatial locality.',
  },
  {
    id: 'q6',
    courseCode: 'WIA1003',
    topic: 'Pipelining',
    question: 'In a 5-stage instruction pipeline, what causes a data hazard?',
    options: [
      'Two consecutive instructions depend on the same register value not yet written back',
      'The power supply drops below 5 volts',
      'A user opens two browser tabs simultaneously',
      'RAM capacity exceeds 32 GB',
    ],
    correctIndex: 0,
    explanation: 'Read-after-write (RAW) dependencies require forwarding or pipeline stalls so the dependent instruction receives the updated value.',
  },
  {
    id: 'q7',
    courseCode: 'WIX1002',
    topic: 'Java & Exceptions',
    question: 'Which Java block guarantees execution whether or not an exception is thrown inside a try block?',
    options: [
      'catch',
      'finally',
      'throws',
      'continue',
    ],
    correctIndex: 1,
    explanation: 'The finally block executes after try/catch completes, making it reliable for closing open file streams and releasing resources.',
  },
  {
    id: 'q8',
    courseCode: 'WIX1001',
    topic: 'Graph Theory',
    question: 'A connected simple graph has an Euler circuit if and only if:',
    options: [
      'Every vertex has an even degree',
      'It contains at least 5 vertices',
      'Every edge has equal weight',
      'It has no cycles',
    ],
    correctIndex: 0,
    explanation: 'An Euler circuit visits every edge exactly once and returns to the starting vertex, which requires every vertex to have even degree.',
  },
];

export const BUS_STOPS: BusStop[] = [
  { id: 'kk12', name: 'Kolej Kediaman Ke-12 (KK12)', shortName: 'KK12', x: 14, y: 24 },
  { id: 'kk8', name: 'Kolej Kediaman Ke-8 (KK8)', shortName: 'KK8', x: 26, y: 52 },
  { id: 'fsktm', name: 'FSKTM (Computer Science)', shortName: 'FSKTM', x: 46, y: 22 },
  { id: 'sains', name: 'Fakulti Sains', shortName: 'F. Sains', x: 66, y: 28 },
  { id: 'library', name: 'Main Library (Pustaka)', shortName: 'Library', x: 56, y: 52 },
  { id: 'dtc', name: 'Dewan Tunku Canselor (DTC)', shortName: 'DTC', x: 76, y: 56 },
  { id: 'umcentral', name: 'UM Central (KPS)', shortName: 'UM Central', x: 48, y: 76 },
  { id: 'lrt', name: 'LRT Universiti Gate', shortName: 'LRT Gate', x: 86, y: 80 },
  { id: 'ppum', name: 'UM Medical Centre (PPUM)', shortName: 'PPUM', x: 20, y: 80 },
];

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 'A',
    name: 'Route A · Campus Loop',
    description: 'KK12 → FSKTM → Fakulti Sains → DTC → UM Central → KK8',
    color: '#12284C',
    frequencyMin: 8,
    operatingHours: '07:00 AM – 10:30 PM',
    stopIds: ['kk12', 'fsktm', 'sains', 'dtc', 'umcentral', 'kk8', 'kk12'],
    crowdLevel: 'Moderate',
    electricFleet: true,
    activeBuses: [
      { id: 'bus-a1', plate: 'UMV 2041', progress: 0.08, speed: 0.0085, passengers: 22, capacity: 36 },
      { id: 'bus-a2', plate: 'UMV 2048', progress: 0.56, speed: 0.0085, passengers: 14, capacity: 36 },
    ],
  },
  {
    id: 'B',
    name: 'Route B · Residential Express',
    description: 'KK12 → KK8 → UM Central → Main Library → FSKTM',
    color: '#0F766E',
    frequencyMin: 10,
    operatingHours: '07:30 AM – 09:30 PM',
    stopIds: ['kk12', 'kk8', 'umcentral', 'library', 'fsktm', 'kk12'],
    crowdLevel: 'Low',
    electricFleet: true,
    activeBuses: [
      { id: 'bus-b1', plate: 'UMV 3110', progress: 0.28, speed: 0.0075, passengers: 11, capacity: 32 },
    ],
  },
  {
    id: 'C',
    name: 'Route C · LRT Connector',
    description: 'LRT Universiti Gate → DTC → Main Library → FSKTM → KK12',
    color: '#B78A28',
    frequencyMin: 12,
    operatingHours: '07:00 AM – 11:00 PM',
    stopIds: ['lrt', 'dtc', 'library', 'fsktm', 'kk12', 'lrt'],
    crowdLevel: 'Busy',
    electricFleet: false,
    activeBuses: [
      { id: 'bus-c1', plate: 'UMA 8821', progress: 0.14, speed: 0.007, passengers: 31, capacity: 36 },
      { id: 'bus-c2', plate: 'UMA 8825', progress: 0.68, speed: 0.007, passengers: 19, capacity: 36 },
    ],
  },
  {
    id: 'E',
    name: 'Route E · PPUM & South Wing',
    description: 'PPUM → UM Central → KK8 → Main Library → DTC',
    color: '#2563EB',
    frequencyMin: 15,
    operatingHours: '07:30 AM – 08:30 PM',
    stopIds: ['ppum', 'umcentral', 'kk8', 'library', 'dtc', 'ppum'],
    crowdLevel: 'Low',
    electricFleet: true,
    activeBuses: [
      { id: 'bus-e1', plate: 'UMV 4007', progress: 0.41, speed: 0.0068, passengers: 9, capacity: 32 },
    ],
  },
];

export const INITIAL_FEES: FeeItem[] = [
  {
    id: 'f1',
    title: 'Tuition Fee — Sem 1, 2026/2027',
    semester: 'Sem 1, 2026/2027',
    amountRm: 1280.0,
    dueDate: '30 Sep 2026',
    status: 'Paid',
    receiptNo: 'UM-RCP-2026-88412',
  },
  {
    id: 'f2',
    title: 'Residential College Fee (KK12)',
    semester: 'Sem 1, 2026/2027',
    amountRm: 560.0,
    dueDate: '15 Oct 2026',
    status: 'Paid',
    receiptNo: 'UM-RCP-2026-90155',
  },
  {
    id: 'f3',
    title: 'Student Activity & Wellness Fee',
    semester: 'Sem 1, 2026/2027',
    amountRm: 120.0,
    dueDate: '05 Jan 2027',
    status: 'Due Soon',
  },
  {
    id: 'f4',
    title: 'Lab & Software Resource Levy',
    semester: 'Sem 2, 2026/2027',
    amountRm: 180.0,
    dueDate: '10 Mar 2027',
    status: 'Upcoming',
  },
];

export const FINANCIAL_AID_APPS: FinancialAidApp[] = [
  {
    id: 'fa1',
    program: 'PTPTN Education Financing',
    provider: 'Perbadanan Tabung Pendidikan Tinggi Nasional',
    amountLabel: 'RM 3,500 / sem',
    submittedDate: '18 Aug 2026',
    status: 'Approved',
    nextStep: 'Next disbursement scheduled for Week 1 of Sem 2.',
  },
  {
    id: 'fa2',
    program: 'Zakat UM Bantuan Pelajar',
    provider: 'UM Bursary & Islamic Affairs Unit',
    amountLabel: 'RM 800 one-off',
    submittedDate: '03 Dec 2026',
    status: 'Action Needed',
    nextStep: 'Upload latest household income slip before 28 Dec 2026.',
  },
  {
    id: 'fa3',
    program: 'Digital Learning Device Grant',
    provider: 'Student Affairs Division (HEP)',
    amountLabel: 'RM 1,000 subsidy',
    submittedDate: '22 Nov 2026',
    status: 'Under Review',
    nextStep: 'Committee review completes by 10 Jan 2027.',
  },
];

export const REGISTRATION_CATALOG: RegistrationCourse[] = [
  {
    code: 'WIA1004',
    title: 'Fundamentals of Artificial Intelligence',
    credits: 3,
    occOptions: [
      {
        occ: 'OCC 1',
        day: 'Mon',
        startHour: 14, // Deliberately clashes with WIA1001 to demonstrate clash detection
        durationHours: 2,
        venue: 'DK2, FSKTM',
        seatsLeft: 8,
        totalSeats: 80,
        lecturer: 'Dr. Azhar Ismail',
      },
      {
        occ: 'OCC 2',
        day: 'Tue',
        startHour: 14,
        durationHours: 2,
        venue: 'BK1, FSKTM',
        seatsLeft: 19,
        totalSeats: 60,
        lecturer: 'Dr. Azhar Ismail',
      },
    ],
  },
  {
    code: 'GIG1012',
    title: 'Philosophy & Current Issues',
    credits: 2,
    occOptions: [
      {
        occ: 'OCC 1',
        day: 'Wed',
        startHour: 14,
        durationHours: 2,
        venue: 'Auditorium KPS',
        seatsLeft: 27,
        totalSeats: 120,
        lecturer: 'Dr. Lim Siew Mei',
      },
    ],
  },
  {
    code: 'WIX1003',
    title: 'Introduction to Cybersecurity',
    credits: 3,
    occOptions: [
      {
        occ: 'OCC 1',
        day: 'Fri',
        startHour: 14,
        durationHours: 2,
        venue: 'Makmal Keselamatan',
        seatsLeft: 11,
        totalSeats: 45,
        lecturer: 'Dr. Hafizuddin Rosli',
      },
    ],
  },
];

export const INITIAL_TICKETS: HelpdeskTicket[] = [
  {
    id: 'HD-2041',
    category: 'IT & Spectrum',
    subject: 'Attendance notification delayed on mobile Safari',
    description: 'During Tuesday morning lecture, the QR window alert arrived 4 minutes late.',
    createdAt: '16 Dec 2026',
    status: 'Resolved',
    response: 'We switched push sync polling to real-time WebSocket fallback for mobile Safari. Please refresh once to receive instant alerts.',
  },
  {
    id: 'HD-2088',
    category: 'Fees & Aid',
    subject: 'Clarification on Zakat UM supporting document format',
    description: 'Can I upload a combined PDF for both parents’ income verification slips?',
    createdAt: '19 Dec 2026',
    status: 'In Progress',
  },
];

export const HELPDESK_FAQS: HelpdeskFaq[] = [
  {
    id: 'faq1',
    category: 'IT & Spectrum',
    question: 'Why does UMBuddy organize courses by OCC group?',
    answer: 'Universiti Malaya courses often have different lecturers, lab times, and announcements per Occurrence (OCC 1, OCC 2, OCC 3). Grouping by OCC hides irrelevant notices and links directly to your registered MAYA timetable slot.',
  },
  {
    id: 'faq2',
    category: 'IT & Spectrum',
    question: 'How does the 80% attendance alert work?',
    answer: 'Whenever a lecturer opens an attendance window, UMBuddy flags it in your Overview reminders and Spectrum course header. If any course dips below 80%, you get an early advisory before exam barring deadlines.',
  },
  {
    id: 'faq3',
    category: 'Campus Shuttle',
    question: 'How accurate are the UM Touch live bus ETAs?',
    answer: 'ETAs combine simulated GPS telemetry along each UM loop with stop-time averages and current passenger load indicators, updating continuously every few seconds.',
  },
  {
    id: 'faq4',
    category: 'Academic & Maya',
    question: 'Can I export my linked MAYA timetable to Google Calendar or Apple Calendar?',
    answer: 'Yes. Inside UM Maya → Timetable, click "Export .ics" to download an industry-standard calendar file containing all your OCC sessions and venues.',
  },
  {
    id: 'faq5',
    category: 'Fees & Aid',
    question: 'Where can I view my CGPA and official academic standing?',
    answer: 'To keep your daily workspace calm and focused on upcoming actions, CGPA is tucked inside UM Maya → Academic Record behind a privacy toggle so you choose when to view it.',
  },
];
