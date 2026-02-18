import { useEffect, useState } from 'react';
import { useChatHistory } from '../contexts/ChatHistoryContext';

interface ChatHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
}

function truncate(str: string, len: number): string {
  if (str.length <= len) return str;
  return str.slice(0, len) + '...';
}

export function ChatHistoryModal({ isOpen, onClose }: ChatHistoryModalProps) {
  const { items, removeItem, clearHistory, setPendingLoad } = useChatHistory();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selected = items.find((i) => i.id === selectedId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-white border border-stone-200 rounded-2xl shadow-xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <h2 className="text-lg font-semibold text-stone-800">Chat History</h2>
          <div className="flex gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="text-sm text-stone-500 hover:text-red-600 transition-colors"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-stone-600 hover:text-stone-800"
            >
              Close
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-1/2 border-b md:border-b-0 md:border-r border-stone-200 overflow-y-auto max-h-48 md:max-h-none">
            {items.length === 0 ? (
              <p className="p-5 text-stone-500 text-sm">No research history yet. Start by asking a question.</p>
            ) : (
              <ul className="p-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                        selectedId === item.id ? 'bg-stone-100 text-stone-900' : 'hover:bg-stone-50 text-stone-700'
                      }`}
                    >
                      <p className="text-sm font-medium truncate">{truncate(item.query, 50)}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{formatDate(item.timestamp)}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {selected ? (
              <div>
                <p className="text-sm font-medium text-stone-800 mb-2">Q: {selected.query}</p>
                <div className="text-sm text-stone-600 whitespace-pre-wrap break-words">
                  {selected.response}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setPendingLoad(selected); onClose(); }}
                    className="px-3 py-1.5 text-sm bg-stone-800 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Load in research
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(selected.id)}
                    className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-stone-500 text-sm">Select a chat to view</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
