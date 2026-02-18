import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import type { FormEvent } from 'react';
import { useResearchStream } from '../hooks/useResearchStream';
import { useChatHistory } from '../contexts/ChatHistoryContext';
import { useToast } from '../contexts/ToastContext';

function renderContent(text: string): Array<{ type: 'text' | 'code'; content: string }> {
  const parts: Array<{ type: 'text' | 'code'; content: string }> = [];
  const codeRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let m;
  while ((m = codeRegex.exec(text)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, m.index) });
    }
    parts.push({ type: 'code', content: m[2] });
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }
  if (parts.length === 0) {
    parts.push({ type: 'text', content: text });
  }
  return parts;
}

export function ResearchPage() {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const lastQueryRef = useRef<string>('');
  const { content, status, error, sendMessage, cancel, reset, loadFromHistory } = useResearchStream();
  const { addItem, pendingLoad, setPendingLoad } = useChatHistory();
  const toast = useToast();

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' });
  }, [content]);

  useEffect(() => {
    if (status === 'completed' && content && lastQueryRef.current) {
      addItem(lastQueryRef.current, content);
      lastQueryRef.current = '';
    }
  }, [status, content, addItem]);

  useEffect(() => {
    if (pendingLoad) {
      loadFromHistory(pendingLoad.query, pendingLoad.response);
      setInput(pendingLoad.query);
      setPendingLoad(null);
    }
  }, [pendingLoad, loadFromHistory, setPendingLoad]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
    }
  }, [input]);

  const lastErrorRef = useRef<string | null>(null);
  useEffect(() => {
    if (error && toast && error !== lastErrorRef.current) {
      lastErrorRef.current = error;
      toast.showError(error);
    }
    if (!error) lastErrorRef.current = null;
  }, [error, toast]);

  const isLoading = status === 'loading' || status === 'streaming';

  const doSubmit = useCallback(() => {
    if (!input.trim() || isLoading) return;
    lastQueryRef.current = input.trim();
    sendMessage(input);
    setInput('');
  }, [input, isLoading, sendMessage]);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      doSubmit();
    },
    [doSubmit]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        doSubmit();
      }
    },
    [doSubmit]
  );

  const renderedContent = useMemo(() => (content ? renderContent(content) : []), [content]);

  return (
    <div className="w-full max-w-3xl animate-fade-in">
      <div className="bg-white/80 backdrop-blur-xl border border-stone-200/80 rounded-2xl shadow-xl overflow-hidden transition-shadow duration-300 hover:shadow-2xl/50">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <h2 className="text-sm font-medium text-stone-700">Research</h2>
          {(content || error) && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-stone-500 hover:text-stone-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-stone-100"
            >
              New search
            </button>
          )}
        </div>
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-white/90 to-transparent pointer-events-none z-10" />
          <div
            ref={outputRef}
            className="min-h-[280px] max-h-[60vh] overflow-y-auto px-5 py-6 scrollbar-hide relative"
          >
            {status === 'idle' && !content && !error && (
              <p className="text-stone-500 text-[15px] leading-relaxed animate-fade-in">
                Enter a research query to begin. Ask about papers, concepts, or scientific topics.
              </p>
            )}
            {status === 'loading' && !content && (
              <div className="flex items-center gap-3 text-stone-500 animate-pulse-soft">
                <div className="flex gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
                    style={{ animationDelay: '0ms' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
                <span className="text-sm">Searching...</span>
              </div>
            )}
            {content && (
              <div className="text-stone-700 text-[15px] leading-relaxed font-sans whitespace-pre-wrap break-words">
                {renderedContent.map((part, i) =>
                  part.type === 'code' ? (
                    <pre
                      key={i}
                      className="my-3 p-4 rounded-xl bg-stone-100 border border-stone-200 text-[13px] font-mono text-stone-800 overflow-x-auto"
                    >
                      <code>{part.content}</code>
                    </pre>
                  ) : (
                    <span key={i} className="block">
                      {part.content}
                    </span>
                  )
                )}
                {(status === 'streaming' || status === 'loading') && (
                  <span
                    className="inline-block w-2 h-4 ml-0.5 bg-blue-500 animate-pulse align-middle"
                    aria-hidden
                  />
                )}
              </div>
            )}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white/90 to-transparent pointer-events-none z-10" />
        </div>
        <form onSubmit={handleSubmit} className="p-5 border-t border-stone-200">
          <div className="flex gap-3">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a research question..."
              disabled={isLoading}
              rows={1}
              className="flex-1 min-h-[48px] max-h-[200px] px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-800 placeholder-stone-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 resize-none transition-all scrollbar-hide"
            />
            {isLoading ? (
              <button
                type="button"
                onClick={cancel}
                className="px-5 py-3 bg-stone-200 text-stone-700 font-medium rounded-xl hover:bg-stone-300 transition-colors shrink-0"
              >
                Cancel
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="px-5 py-3 bg-stone-800 text-white font-medium rounded-xl hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 hover:bg-blue-600 focus:ring-2 focus:ring-blue-400/50"
              >
                Send
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
