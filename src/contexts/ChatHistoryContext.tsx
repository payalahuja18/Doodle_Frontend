import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CHAT_HISTORY_KEY } from '../utils/constants';

export interface ChatHistoryItem {
  id: string;
  query: string;
  response: string;
  timestamp: number;
}

interface ChatHistoryContextValue {
  items: ChatHistoryItem[];
  addItem: (query: string, response: string) => void;
  removeItem: (id: string) => void;
  clearHistory: () => void;
  pendingLoad: ChatHistoryItem | null;
  setPendingLoad: (item: ChatHistoryItem | null) => void;
}

const ChatHistoryContext = createContext<ChatHistoryContextValue | null>(null);

function loadFromStorage(): ChatHistoryItem[] {
  try {
    const raw = localStorage.getItem(CHAT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatHistoryItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: ChatHistoryItem[]): void {
  try {
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function ChatHistoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ChatHistoryItem[]>(loadFromStorage);
  const [pendingLoad, setPendingLoad] = useState<ChatHistoryItem | null>(null);

  useEffect(() => {
    saveToStorage(items);
  }, [items]);

  const addItem = useCallback((query: string, response: string) => {
    const item: ChatHistoryItem = {
      id: crypto.randomUUID(),
      query,
      response,
      timestamp: Date.now(),
    };
    setItems((prev) => [item, ...prev].slice(0, 50));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo(
    () => ({ items, addItem, removeItem, clearHistory, pendingLoad, setPendingLoad }),
    [items, addItem, removeItem, clearHistory, pendingLoad]
  );

  return (
    <ChatHistoryContext.Provider value={value}>{children}</ChatHistoryContext.Provider>
  );
}

export function useChatHistory() {
  const ctx = useContext(ChatHistoryContext);
  if (!ctx) throw new Error('useChatHistory must be used within ChatHistoryProvider');
  return ctx;
}
