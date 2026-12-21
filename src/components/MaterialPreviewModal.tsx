import { Download, FileText, Sparkles, X } from 'lucide-react';
import type { CourseMaterial } from '../data/umData';

interface MaterialPreviewModalProps {
  material: CourseMaterial | null;
  onClose: () => void;
  onAskAi: (prompt: string) => void;
  onDownload: (title: string) => void;
}

export function MaterialPreviewModal({
  material,
  onClose,
  onAskAi,
  onDownload,
}: MaterialPreviewModalProps) {
  if (!material) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={material.title}
    >
      <div
        className="absolute inset-0 bg-[#0F172A]/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-white border border-[#E4E7EC] rounded-2xl shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] flex items-center justify-center shrink-0 text-[#12284C]">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#64748B] tabular-nums">
                {material.courseCode} · {material.occ} · {material.type}
              </p>
              <h2 className="text-lg font-semibold text-[#0F172A] mt-0.5 leading-snug">
                {material.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#F7F8FA] border border-[#E4E7EC] space-y-2 text-sm text-[#334155] leading-relaxed">
          <p>{material.summary}</p>
          <p className="text-xs text-[#64748B] tabular-nums pt-2 border-t border-[#E4E7EC]">
            {material.week} · {material.semester} · Updated {material.updatedAt} · {material.fileSize}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => {
              const title = material.title;
              const code = material.courseCode;
              onClose();
              onAskAi(`Summarize key exam takeaways from ${code}: ${title}`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#12284C] bg-[#F7F8FA] hover:bg-[#EEF2F6] border border-[#E4E7EC] rounded-lg transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask AI to summarize</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onDownload(material.title);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#12284C] hover:bg-[#0D1E3A] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
}
