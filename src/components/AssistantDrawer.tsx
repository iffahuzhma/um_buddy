import { useState, useRef, useEffect } from 'react';
import { X, Send, ArrowRight, FileText, Search, AlertCircle } from 'lucide-react';
import type { CourseMaterial } from '../data/umData';
import type { SectionId } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matchedMaterials?: CourseMaterial[];
  suggestedSection?: SectionId | null;
  suggestedActionLabel?: string | null;
  error?: boolean;
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onNavigate: (section: SectionId, subTab?: string) => void;
  onPreviewMaterial: (material: CourseMaterial) => void;
}

const STARTER_PROMPTS = [
  'Find WIA1001 past year papers on Industry 5.0',
  'When is my next OCC 2 class and venue?',
  'Which shuttle bus goes from KK12 to FSKTM?',
  'Summarize my pending fees and Zakat UM status',
];

export function AssistantDrawer({
  isOpen,
  onClose,
  initialPrompt,
  onClearInitialPrompt,
  onNavigate,
  onPreviewMaterial,
}: AssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialPrompt && initialPrompt.trim()) {
      const q = initialPrompt.trim();
      onClearInitialPrompt?.();
      sendMessage(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function sendMessage(textOverride?: string) {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => !m.error)
        .slice(-6)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, history: historyPayload }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: data?.error || 'Could not reach the study assistant right now. Please try again.',
            error: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer,
          matchedMaterials: Array.isArray(data.matchedMaterials) ? data.matchedMaterials : [],
          suggestedSection: data.suggestedSection || null,
          suggestedActionLabel: data.suggestedActionLabel || null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: 'Network error while connecting to UMBuddy AI. Please check your connection and try again.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="UMBuddy AI Assistant">
      <div
        className="absolute inset-0 bg-[#0F172A]/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <aside className="relative flex flex-col w-full max-w-[440px] h-full bg-white border-l border-[#E4E7EC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E7EC]">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">UMBuddy Assistant</h2>
            <p className="text-xs text-[#64748B] mt-0.5">Search past papers, timetables, routes, and fees</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {messages.length === 0 && (
            <div className="space-y-5">
              <div className="text-sm text-[#475569] leading-relaxed">
                Ask anything across your OCC courses, exam archive, linked MAYA timetable, UM Touch bus routes, or financial aid applications.
              </div>
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#64748B]">Try asking</p>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-[#1E293B] bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E4E7EC] rounded-xl transition-colors cursor-pointer"
                    >
                      <span className="leading-snug">{prompt}</span>
                      <Search className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.role === 'user' ? 'flex justify-end' : 'flex flex-col items-start space-y-3'}
            >
              {msg.role === 'user' ? (
                <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[#12284C] text-white text-sm leading-relaxed">
                  {msg.text}
                </div>
              ) : msg.error ? (
                <div className="w-full px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              ) : (
                <div className="w-full space-y-3">
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-[#F7F8FA] border border-[#E4E7EC] text-sm text-[#1E293B] leading-relaxed whitespace-pre-line">
                    {msg.text}
                  </div>

                  {msg.matchedMaterials && msg.matchedMaterials.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="text-xs font-medium text-[#64748B]">Matched materials</p>
                      {msg.matchedMaterials.map((mat) => (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => {
                            onPreviewMaterial(mat);
                            onClose();
                          }}
                          className="w-full flex items-start gap-3 p-3 text-left rounded-xl border border-[#E4E7EC] bg-white hover:border-[#12284C]/40 hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-[#12284C] mt-0.5 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[#0F172A] truncate">{mat.title}</p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {mat.courseCode} · {mat.occ} · {mat.type} · {mat.semester}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.suggestedSection && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(msg.suggestedSection!);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12284C] hover:underline pl-1 cursor-pointer"
                    >
                      <span>{msg.suggestedActionLabel || `Go to ${msg.suggestedSection}`}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#64748B] px-1">
              <div className="w-4 h-4 border-2 border-[#E4E7EC] border-t-[#12284C] rounded-full animate-spin" />
              <span>Searching courses and campus records...</span>
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="px-5 py-4 border-t border-[#E4E7EC] bg-white"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for past papers, bus route, or deadlines..."
              className="flex-1 h-11 px-4 text-sm bg-[#F7F8FA] border border-[#E4E7EC] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#12284C]/20 focus:border-[#12284C]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="h-11 w-11 flex items-center justify-center rounded-xl bg-[#12284C] text-white hover:bg-[#0D1E3A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
