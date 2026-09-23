import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useAppealStatus } from '../hooks/useAppeal';
import { CheckCircle, Clock, FileText } from 'lucide-react';
export default function OverviewPage() {
  const navigate = useNavigate();

  
  const { data, isLoading: userLoading, error: userError } = useCurrentUser();
  const user = data?.user;
  const isSuspended = user?.isSuspended === true;
  

  
  // console.log(user?.isSuspended)
  
  // only runs once we know the user is suspended
  const {
    data: appealData,
    isLoading: appealLoading,
  } = useAppealStatus(isSuspended);

  if (userLoading) return <p>Loading account details...</p>;
  if (userError) return <p>Couldn't load your account. Please refresh.</p>;
  if (!user) return <p>Couldn't load your account.</p>;


  // most users: not suspended, nothing to show
  if (!isSuspended) {
    return (
      <div>
        <div className="space-y-5 md:space-y-6">

          {/* ── Metric cards ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

            <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-500">Applications Sent</p>
                <h3 className="text-2xl md:text-3xl font-bold mt-1">12</h3>
              </div>
              <div className="p-2.5 md:p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <CheckCircle size={22} />
              </div>
            </div>

            <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-500">Interviews Scheduled</p>
                <h3 className="text-2xl md:text-3xl font-bold mt-1">2</h3>
              </div>
              <div className="p-2.5 md:p-3 bg-zinc-100 text-black rounded-lg shrink-0">
                <Clock size={22} />
              </div>
            </div>

            {/* On 2-col tablet grid this card spans both columns for a balanced look */}
            <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
              <div>
                <p className="text-xs md:text-sm font-medium text-gray-500">Profile Strength</p>
                <h3 className="text-2xl md:text-3xl font-bold mt-1">85%</h3>
              </div>
              <div className="p-2.5 md:p-3 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <FileText size={22} />
              </div>
            </div>

          </div>

          {/* ── Recent Activity ── */}
          <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-base md:text-lg font-bold mb-4 text-zinc-900">Recent Activity</h3>
            <div className="border-l-2 border-emerald-500 ml-3 space-y-5 md:space-y-6 py-2">
              <div className="relative pl-5 md:pl-6">
                <div className="absolute -left-[7px] top-1.5 bg-emerald-500 h-3 w-3 rounded-full shrink-0" />
                <p className="text-sm font-semibold leading-snug">
                  Applied to Full-stack Developer role at Peeps Inc.
                </p>
                <span className="text-xs text-gray-400">2 days ago</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  // suspended, still checking for an existing appeal
  if (appealLoading) return <p>Checking appeal status...</p>;

  const appeals = appealData?.data ?? [];
  const latestAppeal = appeals[0]; // sorted newest-first by the backend

  return (
    <div className="rounded-lg border border-red-300 bg-red-50 p-4">
      <h2 className="font-semibold text-red-800">Your account is suspended</h2>

      {latestAppeal ? (
        <div className="mt-2">
          <p>You already have an appeal on file.</p>
          <p className="mt-1">
            Status: <span className="font-medium capitalize">{latestAppeal.status}</span>
          </p>
          {latestAppeal.adminNotes && (
            <p className="mt-1 text-sm text-gray-700">Note: {latestAppeal.adminNotes}</p>
          )}
        </div>
      ) : (
        <button
          onClick={() => navigate('/appeal')}
          className="mt-3 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Begin Appeal Process
        </button>
      )}
    </div>
  );
}
