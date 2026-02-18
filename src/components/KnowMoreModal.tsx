import { useEffect } from 'react';

interface KnowMoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function KnowMoreModal({ isOpen, onClose }: KnowMoreModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-lg bg-white border border-stone-200 rounded-2xl p-6 shadow-xl max-h-[85vh] overflow-y-auto">
        <h2 className="text-lg font-semibold text-stone-800 mb-4">About Doodle</h2>
        <div className="space-y-4 text-stone-600 text-[15px] leading-relaxed">
          <p>
            <strong className="text-stone-800">Doodle</strong> is an autonomous AI-powered scientific research platform 
            designed to help researchers, students, and curious minds explore scientific topics quickly and effectively.
          </p>
          <p>
            Simply type your research question — whether it&apos;s about a paper, concept, or domain — and receive 
            synthesized, coherent answers powered by advanced language models.
          </p>
          <p>
            Use the research panel to ask questions, and your chat history is saved locally so you can revisit 
            past conversations anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 bg-stone-800 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors duration-200"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
