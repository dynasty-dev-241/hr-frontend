
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

// Change this import to match your project's actual config location.
// import { BASE_URL } from '../config';

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function EmployerRoute({ children }) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let cancelled = false;

    const verifyEmployer = async () => {
      try {
        const response = await fetch(`${BASE_URL}/auth/me`, {
          credentials: 'include',
          headers: {
            ...(localStorage.getItem('authToken')
              ? {
                  Authorization: `Bearer ${localStorage.getItem('authToken')}`,
                }
              : {}),
          },
        });

        if (!response.ok) {
          throw new Error('Unable to verify your account.');
        }

        const data = await response.json();
        const role = data.user?.roles?.toLowerCase();

        console.log(role);

        if (!cancelled) {
          setStatus(role === 'employer' ? 'allowed' : 'denied');
        }
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
        }
      }
    };

    verifyEmployer();

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" />
          <p className="text-sm text-gray-600">
            Verifying employer access...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/dashboard/become-employer" replace />;
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Unable to verify your access
        </h2>
        <p className="max-w-md text-sm text-gray-600">
          We couldn't verify your employer account. Please try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (status === 'allowed') {
    return <Navigate to="/employer" replace />;
  }

  return children;
}
