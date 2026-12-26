import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="font-display text-6xl font-extrabold text-navy-900">404</span>
      <h1 className="mt-3 font-display text-2xl font-bold text-navy-900">
        Route not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The requested page does not exist or has been relocated within the Meridian platform.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Return Home
        </Button>
      </Link>
    </div>
  );
}
