
import { useEffect, useState, cloneElement } from 'react';
import { Navigate } from 'react-router-dom';

const BASE_URL = import.meta.env.VITE_BASE_URL;

// export default function EmployerRoute({ children }) {
//   const [status, setStatus] = useState('checking');
//   const [retryCount, setRetryCount] = useState(0);

//   useEffect(() => {
//     let cancelled = false;

//     const verifyEmployer = async () => {
//       try {
//         setStatus('checking');

//         const token = localStorage.getItem('authToken');

//         const response = await fetch(`${BASE_URL}/auth/me`, {
//           method: 'GET',
//           credentials: 'include',
//           headers: {
//             ...(token ? { Authorization: `Bearer ${token}` } : {}),
//           },
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(
//             data?.message || 'Unable to verify your account.'
//           );
//         }

//         const roles = data.user?.roles || [];

//         if (!Array.isArray(roles)) {
//           throw new Error('Invalid user role information.');
//         }

//         const isEmployer = roles.includes('employer');

//         console.log('User roles:', roles);
//         console.log('Employer access:', isEmployer);

//         if (!cancelled) {
//           setStatus(isEmployer ? 'allowed' : 'denied');
//         }
//       } catch (error) {
//         console.error('Employer verification failed:', error);

//         if (!cancelled) {
//           setStatus('error');
//         }
//       }
//     };

//     verifyEmployer();

//     return () => {
//       cancelled = true;
//     };
//   }, [retryCount]);

//   if (status === 'checking') {
//     return (
//       <div className="flex min-h-[50vh] items-center justify-center">
//         <div className="text-center">
//           <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" />
//           <p className="text-sm text-gray-600">
//             Verifying employer access...
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (status === 'denied') {
//     return <Navigate to="/dashboard/become-employer" replace />;
//   }

//   if (status === 'error') {
//     return (
//       <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
//         <h2 className="text-xl font-semibold text-gray-900">
//           Unable to verify your access
//         </h2>

//         <p className="max-w-md text-sm text-gray-600">
//           We couldn't verify your employer account. Please try again.
//         </p>

//         <button
//           onClick={() => setRetryCount(prev => prev + 1)}
//           className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
//         >
//           Try again
//         </button>
//       </div>
//     );
//   }

//   // Authorized users should access their originally requested page.
//   if (status === 'allowed') {
//     return children;
//   }

//   return null;
// }

export default function EmployerRoute({ children }) {
  const [status, setStatus] = useState('checking');
  const [currentUser, setCurrentUser] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const verifyEmployer = async () => {
      try {
        setStatus('checking');

        const token = localStorage.getItem('authToken');

        const response = await fetch(`${BASE_URL}/auth/me`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || 'Unable to verify your account.');
        }

        const user = data.user;

        if (!user) {
          throw new Error('Unable to identify your account.');
        }

        const roles = user.roles || [];

        if (!Array.isArray(roles)) {
          throw new Error('Invalid user role information.');
        }

        const isEmployer = roles.includes('employer');

        if (!cancelled) {
          setCurrentUser(user);
          setStatus(isEmployer ? 'allowed' : 'denied');
        }

      } catch (error) {
        console.error('Employer verification failed:', error);

        if (!cancelled) {
          setStatus('error');
        }
      }
    };

    verifyEmployer();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // Keep your existing checking, denied and error screens here.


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
          onClick={() => setRetryCount(prev => prev + 1)}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Try again
        </button>
      </div>
    );
  }
  if (status === 'allowed') {
    return cloneElement(children, { currentUser });
  }

  return null;
}
