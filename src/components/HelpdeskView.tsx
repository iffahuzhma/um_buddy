import { useMemo, useState } from 'react';
import { ChevronDown, Mail, MessageSquare, Phone, Search, Send } from 'lucide-react';
import { HELPDESK_FAQS, type HelpdeskTicket } from '../data/umData';

interface HelpdeskViewProps {
  tickets: HelpdeskTicket[];
  onSubmitTicket: (
    category: HelpdeskTicket['category'],
    subject: string,
    description: string
  ) => void;
  onOpenAssistant: (prompt?: string) => void;
}

export function HelpdeskView({
  tickets,
  onSubmitTicket,
  onOpenAssistant,
}: HelpdeskViewProps) {
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELPDESK_FAQS[0].id);
  const [category, setCategory] = useState<HelpdeskTicket['category']>('IT & Spectrum');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return HELPDESK_FAQS;
    return HELPDESK_FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    onSubmitTicket(category, subject.trim(), description.trim());
    setSubject('');
    setDescription('');
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Support · Helpdesk</p>
          <h1 className="text-2xl font-semibold text-[#0F172A] mt-1">Student helpdesk</h1>
          <p className="text-sm text-[#475569] mt-1">
            Quick answers, campus contacts, and one ticket inbox for IT, academic, fees, and shuttle issues.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenAssistant('I need help with my UM Maya or Spectrum account')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#12284C] bg-white border border-[#E4E7EC] hover:border-[#12284C]/35 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Ask UMBuddy AI first</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: FAQs & Contacts */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search common questions..."
              className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-[#E4E7EC] rounded-xl focus:outline-none focus:border-[#12284C]"
            />
          </div>

          <div className="bg-white border border-[#E4E7EC] rounded-2xl divide-y divide-[#F1F5F9]">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#FAFBFD] transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-xs text-[#64748B]">{faq.category}</p>
                      <p className="text-sm font-medium text-[#0F172A] mt-0.5">{faq.question}</p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#475569] leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Campus direct contacts */}
          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569]">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#12284C] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#0F172A]">UM Digital Support</p>
                <p className="mt-0.5">helpdesk@um.edu.my</p>
                <p className="text-[#64748B]">Replies within 1 working day</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#12284C] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#0F172A]">Student Affairs Hotline</p>
                <p className="mt-0.5 font-mono tabular-nums">+603-7967 3500</p>
                <p className="text-[#64748B]">Mon–Fri · 8:30 AM – 5:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Submit Ticket & Track */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Submit a ticket</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Routed directly to the relevant UM office.
              </p>
            </div>

            <div className="space-y-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HelpdeskTicket['category'])}
                aria-label="Ticket category"
                className="w-full h-10 px-3 text-sm bg-[#F7F8FA] border border-[#E4E7EC] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#12284C]"
              >
                <option value="IT & Spectrum">IT & Spectrum</option>
                <option value="Academic & Maya">Academic & Maya</option>
                <option value="Fees & Aid">Fees & Aid</option>
                <option value="Campus Shuttle">Campus Shuttle</option>
              </select>

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Short subject"
                className="w-full h-10 px-3.5 text-sm bg-[#F7F8FA] border border-[#E4E7EC] rounded-xl focus:outline-none focus:border-[#12284C]"
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe what happened, including course code or bus route if relevant..."
                className="w-full p-3.5 text-sm bg-[#F7F8FA] border border-[#E4E7EC] rounded-xl focus:outline-none focus:border-[#12284C] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={!subject.trim() || !description.trim()}
              className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send request</span>
            </button>
          </form>

          <div className="bg-white border border-[#E4E7EC] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">Your tickets</h2>
            <div className="divide-y divide-[#F1F5F9]">
              {tickets.map((t) => (
                <div key={t.id} className="py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[#64748B] tabular-nums">{t.id}</span>
                    <span
                      className={`font-medium ${
                        t.status === 'Resolved'
                          ? 'text-emerald-700'
                          : t.status === 'In Progress'
                          ? 'text-amber-700'
                          : 'text-[#12284C]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#0F172A]">{t.subject}</p>
                  <p className="text-xs text-[#64748B]">
                    {t.category} · {t.createdAt}
                  </p>
                  {t.response && (
                    <p className="text-xs text-[#475569] bg-[#F7F8FA] rounded-lg p-2.5 mt-2 leading-relaxed">
                      {t.response}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
