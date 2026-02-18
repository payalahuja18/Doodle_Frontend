import { useCallback, useRef, useState } from 'react';
import { postStreaming } from '../services/apiService';
import type { StreamStatus } from '../types';

interface UseResearchStreamReturn {
  content: string;
  status: StreamStatus;
  error: string | null;
  sendMessage: (message: string) => Promise<void>;
  cancel: () => void;
  reset: () => void;
  loadFromHistory: (query: string, response: string) => void;
}

export function useResearchStream(): UseResearchStreamReturn {
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<StreamStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const reset = useCallback(() => {
    cancel();
    setContent('');
    setStatus('idle');
    setError(null);
    abortControllerRef.current = null;
  }, [cancel]);

  const loadFromHistory = useCallback((query: string, response: string) => {
    cancel();
    setContent(response);
    setStatus('completed');
    setError(null);
    abortControllerRef.current = null;
    void query;
  }, [cancel]);

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;
    abortControllerRef.current = new AbortController();
    setContent('');
    setError(null);
    setStatus('loading');

    try {
      await postStreaming(
        '/api/research/',
        { message: message.trim() },
        (chunk) => {
          setStatus('streaming');
          setContent((prev) => prev + chunk);
        },
        abortControllerRef.current.signal
      );
      setStatus('completed');
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setStatus('completed');
          return;
        }
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
      setStatus('error');
    } finally {
      abortControllerRef.current = null;
    }
  }, []);

  return { content, status, error, sendMessage, cancel, reset, loadFromHistory };
}
