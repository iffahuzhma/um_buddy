import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  BUS_ROUTES,
  BUS_STOPS,
  COURSES,
  COURSE_MATERIALS,
  EXAMS,
  FINANCIAL_AID_APPS,
  HELPDESK_FAQS,
  INITIAL_FEES,
  INITIAL_TIMETABLE,
  STUDENT_PROFILE,
} from './src/data/umData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function buildCampusContext(): string {
  const courseList = COURSES.map(
    (c) =>
      `- ${c.code} (${c.occ}): ${c.title}, Lecturer: ${c.lecturer}, Next class: ${c.nextClass} at ${c.venue}, Attendance: ${c.attendanceAttended}/${c.attendanceTotal} (${Math.round((c.attendanceAttended / c.attendanceTotal) * 100)}%)${c.attendanceWindowOpen ? ` [ATTENDANCE OPEN NOW, code ${c.attendanceCode}]` : ''}`
  ).join('\n');

  const materialsList = COURSE_MATERIALS.map(
    (m) =>
      `- [ID:${m.id}] ${m.courseCode} (${m.occ}) · ${m.type} · ${m.title} (${m.week}, ${m.semester}): ${m.summary} [tags: ${m.tags.join(', ')}]`
  ).join('\n');

  const timetableList = INITIAL_TIMETABLE.map(
    (t) =>
      `- ${t.day} ${t.startHour}:00 (${t.durationHours}h): ${t.courseCode} ${t.courseTitle} (${t.occ}, ${t.type}) at ${t.venue}`
  ).join('\n');

  const examList = EXAMS.map(
    (e) =>
      `- ${e.courseCode} (${e.occ}): ${e.date} at ${e.time} (${e.duration}), Venue: ${e.venue}, Seat: ${e.seat}, Format: ${e.format}, Topics: ${e.topicsCovered.join(', ')}`
  ).join('\n');

  const busList = BUS_ROUTES.map(
    (r) =>
      `- ${r.name}: ${r.description}, Every ${r.frequencyMin} min, Hours: ${r.operatingHours}, Crowd: ${r.crowdLevel}, Electric: ${r.electricFleet ? 'Yes' : 'No'}`
  ).join('\n');

  const stopList = BUS_STOPS.map((s) => `${s.name} (${s.shortName})`).join(', ');

  const feeList = INITIAL_FEES.map(
    (f) => `- ${f.title}: RM ${f.amountRm.toFixed(2)}, Due: ${f.dueDate}, Status: ${f.status}`
  ).join('\n');

  const aidList = FINANCIAL_AID_APPS.map(
    (a) => `- ${a.program} (${a.amountLabel}): Status ${a.status}. Next: ${a.nextStep}`
  ).join('\n');

  const faqList = HELPDESK_FAQS.map((f) => `- Q: ${f.question} A: ${f.answer}`).join('\n');

  return `Student: ${STUDENT_PROFILE.name} (${STUDENT_PROFILE.matricNo}), ${STUDENT_PROFILE.program}, ${STUDENT_PROFILE.currentWeek}, ${STUDENT_PROFILE.semesterLabel}. Default OCC: ${STUDENT_PROFILE.defaultOcc}. College: ${STUDENT_PROFILE.college}.

Enrolled Courses (SPECTRUM):
${courseList}

Indexed Course Materials (use exact IDs when matching):
${materialsList}

Weekly Timetable (MAYA linked):
${timetableList}

Final Exam Schedule (UM EXAM):
${examList}

UM Touch Campus Shuttle Routes:
${busList}
Stops: ${stopList}

Fees & Payments (UM MAYA):
${feeList}

Financial Assistance Applications:
${aidList}

Helpdesk FAQs:
${faqList}`;
}

app.post('/api/assistant', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];

    if (!query) {
      return res.status(400).json({ error: 'Please enter a question or material search query.' });
    }

    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in this environment. Please add it in Settings > Secrets to enable UMBuddy AI search.',
      });
    }

    const systemInstruction = `You are UMBuddy Assistant, a calm, concise, helpful study and campus assistant for Universiti Malaya (UM) students.
You help students search past-year papers, lecture notes, OCC-specific updates, exam halls/seats, linked MAYA timetables, attendance reminders, UM Touch shuttle routes, fees, and financial assistance.
Keep answers warm, well-structured, and concise (under 150 words unless listing multiple materials). Avoid clutter or emojis.
Only cite materials from the provided context. For any relevant course materials, include their exact IDs in the matchedMaterialIds array so the UI can show clickable material cards.
Also suggest one relevant app tab in suggestedSection from: "overview" | "spectrum" | "touch" | "maya" | "helpdesk" | null.
Return strictly valid JSON matching the requested schema.`;

    const recentConversation = history
      .filter((h: unknown) => h && typeof h === 'object' && 'role' in h && 'text' in h)
      .map((h: { role: string; text: string }) => `${h.role === 'user' ? 'Student' : 'Assistant'}: ${String(h.text).slice(0, 400)}`)
      .join('\n');

    const prompt = `CAMPUS CONTEXT:
${buildCampusContext()}

${recentConversation ? `RECENT CONVERSATION:\n${recentConversation}\n\n` : ''}STUDENT QUESTION:
${query}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: {
              type: 'string',
              description: 'Helpful, calm, concise response grounded in the UM campus context.',
            },
            matchedMaterialIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Exact material IDs (e.g. m1, m2) relevant to the student query.',
            },
            suggestedSection: {
              type: ['string', 'null'],
              description: 'One of: overview, spectrum, touch, maya, helpdesk, or null.',
            },
            suggestedActionLabel: {
              type: ['string', 'null'],
              description: 'Short button label like "Open Spectrum Materials" or "Track Route A Bus".',
            },
          },
          required: ['answer', 'matchedMaterialIds'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
    }

    let parsed: {
      answer: string;
      matchedMaterialIds?: string[];
      suggestedSection?: string | null;
      suggestedActionLabel?: string | null;
    };

    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { answer: rawText, matchedMaterialIds: [], suggestedSection: null, suggestedActionLabel: null };
    }

    const validIds = new Set(COURSE_MATERIALS.map((m) => m.id));
    const matchedMaterials = (parsed.matchedMaterialIds || [])
      .filter((id) => validIds.has(id))
      .slice(0, 4)
      .map((id) => COURSE_MATERIALS.find((m) => m.id === id)!)
      .filter(Boolean);

    const allowedSections = new Set(['overview', 'spectrum', 'touch', 'maya', 'helpdesk']);
    const suggestedSection =
      parsed.suggestedSection && allowedSections.has(parsed.suggestedSection) ? parsed.suggestedSection : null;

    return res.json({
      answer: parsed.answer,
      matchedMaterials,
      suggestedSection,
      suggestedActionLabel: suggestedSection ? parsed.suggestedActionLabel || null : null,
    });
  } catch (err: unknown) {
    console.error('Gemini assistant error:', err);
    const message = err instanceof Error ? err.message : 'Unable to reach UMBuddy AI right now.';
    const lower = message.toLowerCase();
    if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('401') || lower.includes('403')) {
      return res.status(401).json({
        error: 'The Gemini API key could not be verified. Please check your key in Settings > Secrets.',
      });
    }
    if (lower.includes('resource_exhausted') || lower.includes('429')) {
      return res.status(429).json({
        error: 'AI assistant quota reached temporarily. Please wait a moment and try again.',
      });
    }
    return res.status(500).json({ error: `Assistant error: ${message}` });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(ai) });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`UMBuddy server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
