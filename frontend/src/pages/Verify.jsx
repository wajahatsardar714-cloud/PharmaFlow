import { useState } from 'react';
import { apiRequest } from '../lib/api';
import PageHeader from '../components/PageHeader';

const Verify = () => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest(`/api/verify?code=${encodeURIComponent(code)}`, { auth: true });
      setResult(data);
    } catch (error) {
      setResult({ valid: false, reason: error.message || 'Verification failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Verify Serialization" subtitle="Check authenticity of a code or lot." />
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleVerify}>
        <input
          className="flex-1 rounded-xl border border-tealbrand-100 px-4 py-3 text-sm"
          placeholder="Enter code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-tealbrand-600 px-4 py-3 text-sm font-semibold text-white"
        >
          {loading ? 'Checking...' : 'Verify'}
        </button>
      </form>

      {result && (
        <div className="rounded-2xl border border-tealbrand-100 bg-white/80 p-6">
          <p className="text-sm font-semibold text-slate-900">
            {result.valid ? 'Authentic code' : 'Not verified'}
          </p>
          <p className="mt-2 text-sm text-slate-600">Status: {result.status || result.reason}</p>
          {result.product && (
            <p className="mt-2 text-sm text-slate-600">
              Product: {result.product.name} ({result.product.strength})
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default Verify;
