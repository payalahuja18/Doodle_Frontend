import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-100 px-4">
      <h1 className="text-6xl font-light text-stone-400">404</h1>
      <p className="mt-2 text-stone-500">Page not found</p>
      <Link
        to="/"
        replace
        className="mt-6 text-blue-600 hover:text-blue-700 font-medium transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
