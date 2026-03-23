import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useWeight } from '../hooks/useWeight';
import { formatDate, formatShortDate, formatWeight, kgToLb, lbToKg } from '../utils/format';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import { Weight as WeightIcon, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

// IOM gestational weight gain guidelines (kg)
const IOM_GUIDELINES = {
  1: { min: 0.5,  max: 2.0,  label: 'T1: 0.5–2 kg total' },
  2: { min: 5.0,  max: 8.0,  label: 'T2: ~5–8 kg' },
  3: { min: 11.0, max: 16.0, label: 'T3: 11–16 kg total' },
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-md px-3 py-2 text-sm">
      <p className="font-medium text-slate-700">{label}</p>
      <p className="text-teal-600 font-semibold">{payload[0].value} {payload[0].payload.unit}</p>
      {payload[0].payload.note && (
        <p className="text-slate-400 text-xs mt-0.5">{payload[0].payload.note}</p>
      )}
    </div>
  );
}

export default function WeightPage() {
  const { user } = useAuth();
  const {
    entries, chartData, pagination, loading, error,
    fetchEntries, fetchChart, addEntry, deleteEntry,
  } = useWeight();

  const [form, setForm]         = useState({ value: '', note: '', recordedAt: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [displayUnit, setDisplayUnit] = useState(user?.weightUnit || 'kg');
  const [page, setPage]         = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchEntries(1);
    fetchChart();
  }, []);

  function convertValue(value, fromUnit) {
    if (fromUnit === displayUnit) return Number(value).toFixed(1);
    return fromUnit === 'kg' ? kgToLb(value) : lbToKg(value);
  }

  const chartPoints = chartData.map((e) => ({
    date:  formatShortDate(e.recordedAt),
    value: parseFloat(convertValue(e.value, e.unit)),
    unit:  displayUnit,
    note:  e.note,
  }));

  async function handleAdd(ev) {
    ev.preventDefault();
    if (!form.value) { setFormError('Please enter a weight value'); return; }
    setFormError('');
    setSubmitting(true);
    try {
      await addEntry({
        value:      Number(form.value),
        unit:       displayUnit,
        note:       form.note,
        recordedAt: form.recordedAt || undefined,
      });
      setForm({ value: '', note: '', recordedAt: '' });
      await Promise.all([fetchEntries(page), fetchChart()]);
    } catch (err) {
      setFormError(err.response?.data?.error?.message || 'Failed to log entry');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteEntry(id);
      await Promise.all([fetchEntries(page), fetchChart()]);
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  }

  async function handlePage(next) {
    setPage(next);
    await fetchEntries(next);
  }

  const guideline = IOM_GUIDELINES[user?.trimester || 1];

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <WeightIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Weight Tracking</h1>
            <p className="text-sm text-slate-500">{guideline.label} recommended this trimester</p>
          </div>
        </div>

        {/* Unit toggle */}
        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
          {['kg', 'lb'].map((u) => (
            <button
              key={u}
              onClick={() => setDisplayUnit(u)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                displayUnit === u
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Log form */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Log today's weight</h2>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[120px]">
            <label className="label">Weight ({displayUnit})</label>
            <input
              className="input"
              type="number"
              step="0.1"
              placeholder={displayUnit === 'kg' ? '65.5' : '144.5'}
              value={form.value}
              onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
              min={20}
              max={300}
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="label">Note (optional)</label>
            <input
              className="input"
              placeholder="After breakfast..."
              value={form.note}
              onChange={(e) => setForm((p) => ({ ...p, note: e.target.value }))}
              maxLength={200}
            />
          </div>
          <div className="min-w-[160px]">
            <label className="label">Date (optional)</label>
            <input
              className="input"
              type="date"
              value={form.recordedAt}
              onChange={(e) => setForm((p) => ({ ...p, recordedAt: e.target.value }))}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          <button type="submit" className="btn-primary h-[42px]" disabled={submitting}>
            {submitting ? <Spinner size="sm" /> : <><Plus className="w-4 h-4" /> Log</>}
          </button>
        </form>
        {formError && <p className="error-text mt-2">{formError}</p>}
      </div>

      {/* Chart */}
      {chartPoints.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Weight trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartPoints} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0d9488"
                strokeWidth={2}
                dot={{ fill: '#0d9488', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Showing last {chartPoints.length} entries · IOM guidelines: {guideline.label}
          </p>
        </div>
      )}

      {/* Entry list */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">History</h2>

        {error && <Alert type="error" message={error} />}

        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : entries.length === 0 ? (
          <div className="text-center py-10">
            <WeightIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No entries yet. Log your first weight above.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className="text-lg font-semibold text-teal-700">
                    {convertValue(entry.value, entry.unit)} {displayUnit}
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">{formatDate(entry.recordedAt)}</p>
                    {entry.note && <p className="text-xs text-slate-400">{entry.note}</p>}
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(entry._id)}
                  disabled={deletingId === entry._id}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  {deletingId === entry._id
                    ? <Spinner size="sm" />
                    : <Trash2 className="w-4 h-4" />
                  }
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <button
              onClick={() => handlePage(page - 1)}
              disabled={page === 1}
              className="btn-secondary flex items-center gap-1 py-1.5 px-3 text-sm disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pagination.pages}
            </span>
            <button
              onClick={() => handlePage(page + 1)}
              disabled={page === pagination.pages}
              className="btn-secondary flex items-center gap-1 py-1.5 px-3 text-sm disabled:opacity-40"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
