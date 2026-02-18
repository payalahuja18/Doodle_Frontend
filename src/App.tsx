import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ChatHistoryProvider } from './contexts/ChatHistoryContext';
import { ToastProvider } from './contexts/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Toast } from './components/Toast';
import { router } from './app/router';

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100">
      <div className="flex gap-2">
        <span className="w-2 h-2 rounded-full bg-stone-500 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-stone-500 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full bg-stone-500 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ChatHistoryProvider>
          <ToastProvider>
            <Suspense fallback={<LoadingFallback />}>
              <RouterProvider router={router} />
            </Suspense>
            <Toast />
          </ToastProvider>
        </ChatHistoryProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
