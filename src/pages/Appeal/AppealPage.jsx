import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubmitAppeal } from '../hooks/useAppeal';

export default function AppealPage() {
  const [reason, setReason] = useState('');
  const navigate = useNavigate();
  const { mutate, isPending, error, isSuccess } = useSubmitAppeal();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;

    mutate(reason, {
      onSuccess: () => {
        navigate('/overview'); // adjust to your actual route
      },
    });
  };

  return (
    <div className="max-w-lg mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Submit an Appeal</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Explain why your account should be reinstated..."
          className="w-full rounded border p-3 min-h-[140px]"
          required
        />

        {error && (
          <p className="mt-2 text-sm text-red-600">
            {error.message || 'Failed to submit appeal. Please try again.'}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="mt-3 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isPending ? 'Submitting...' : 'Submit Appeal'}
        </button>
      </form>
    </div>
  );
}