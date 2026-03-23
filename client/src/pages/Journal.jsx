import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useJournal } from '../hooks/useJournal';
import { formatDate, formatShortDate } from '../utils/format';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import { BookHeart, Trash2, Phone, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

// ── Emotion config ────────────────────────────────────────────────────────────
const EMOTION_CONFIG = {
  happy:       { emoji: '😊', color: '#f59e0b', label: 'Happy'       },
  calm:        { emoji: '😌', color: '#0d9488', label: 'Calm'        },
  anxious:     { emoji: '😰', color: '#f97316', label: 'Anxious'     },
  sad:         { emoji: '😢', color: '#6366f1', label: 'Sad'         },
  tired:       { emoji: '😴', color: '#8b5cf6', label: 'Tired'       },
  hopeful:     { emoji: '🌱', color: '#10b981', label: 'Hopeful'     },
  overwhelmed: { emoji: '😵', color: '#ef4444', label: 'Overwhelmed' },
  grateful:    { emoji: '🙏', color: '#ec4899', label: 'Grateful'    },
  neutral:     { emoji: '😐', color: '#94a3b8', label: 'Neutral'     },
};

// ── Crisis helpline card ───────────────────────────────────────────────────────
function CrisisCard() {
  return (
    <div className="border-2 border-red-200 bg-red-50 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <Phone className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-red-700 text-sm">We noticed you might be having a tough time</p>
          <p className="text-red-600 text-sm mt-1">
            You don't have to go through this alone. Please reach out to a professional — they are here to help.
          </p>
          <div className="mt-3 space-y-1">
            <p className="text-sm font-medium text-red-700">
              📞 iCall: <a href="tel:9152987821" className="underline">9152987821</a>
            </p>
            <p className="text-sm font-medium text-red-700">
              📞 Vandrevala Foundation: <a href="tel:18002662345" className="underline">1800-2662-345</a>
            </p>
          </div>
          <p className="text-xs text-red-500 mt-2">Available 24/7 · Free · Confidential</p>
        </div>
      </div>
    </div>
  );
}

// ── AI Response card ──────────────────────────────────────────────────────────
function AIResponseCard({ emotion, aiResponse }) {
  const config = EMOTION_CONFIG[emotion] || EMOTION_CONFIG.neutral;
  return (
    <div className="border border-teal-100 bg-teal-50 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-teal-600" />
        <span className="text-sm font-semibold text-teal-700">AI companion response</span>
        <span className="ml-auto text-lg" title={config.label}>{config.emoji}</span>
        <span className="text-xs font-medium text-teal-600 bg-teal-100 px-2 py-0.5 rounded-full">
          {config.label}
        </span>
      </div>
      <p className="text-slate-700 text-sm leading-relaxed">{aiResponse}</p>
      <p className="text-xs text-slate-400 mt-3 italic">
        This is AI-generated guidance, not medical advice. Always consult your healthcare provider.
      </p>
    </div>
  );
}

// ── Mood chart tooltip ────────────────────────────────────────────────────────
function MoodTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const emotion = payload[0]?.payload?.emotion;
  const config  = EMOTION_CONFIG[emotion] || EMOTION_CONFIG.neutral;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-md px-3 py-2 text-sm">
      <p className="text-slate-500">{label}</p>
      <p className="font-medium text-slate-800">{config.emoji} {config.label}</p>
    </div>
  );
}

// Encode emotions as numbers for bar chart
const EMOTION_SCORE = {
  overwhelmed: 1, anxious: 2, sad: 3, tired: 4,
  neutral: 5, calm: 6, hopeful: 7, grateful: 8, happy: 9,
};

export default function Journal() {
  const {
    entries, chartData, pagination, loading, error,
    fetchEntries, fetchChart, addEntry, deleteEntry,
  } = useJournal();

  const [content,          setContent]          = useState('');
  const [submitting,       setSubmitting]        = useState(false);
  const [formError,        setFormError]         = useState('');
  const [latestResponse,   setLatestResponse]    = useState(null); // { emotion, aiResponse, distressDetected }
  const [page,             setPage]              = useState(1);
  const [deletingId,       setDeletingId]        = useState(null);

  useEffect(() => {
    fetchEntries(1);
    fetchChart();
  }, []);

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!content.trim()) { setFormError('Please write something before submitting'); return; }
    if (content.trim().length < 10) { setFormError('Entry is too short — write a little more'); return; }
    setFormError('');
    setSubmitting(true);
    setLatestResponse(null);
    try {
      const { entry, distressDetected } = await addEntry(content.trim());
      setLatestResponse({ emotion: entry.emotion, aiResponse: entry.aiResponse, distressDetected });
      setContent('');
      await Promise.all([fetchEntries(1), fetchChart()]);
      setPage(1);
    } catch (err) {
      setFormError(err.response?.data?.error?.message || 'Failed to save entry. Please try again.');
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

  // Build chart data
  const chartPoints = chartData.map((e) => ({
    date:    formatShortDate(e.createdAt),
    score:   EMOTION_SCORE[e.emotion] || 5,
    emotion: e.emotion,
    color:   EMOTION_CONFIG[e.emotion]?.color || '#94a3b8',
  }));

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center">
          <BookHeart className="w-5 h-5 text-rose-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Emotional Journal</h1>
          <p className="text-sm text-slate-500">Write freely — your AI companion will respond</p>
        </div>
      </div>

      {/* Write form */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">How are you feeling today?</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            className="input resize-none"
            rows={5}
            placeholder="Write about your day, your feelings, any worries or joys..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={5000}
            disabled={submitting}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{content.length}/5000</span>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? <><Spinner size="sm" /> Analysing...</>
                : <><Sparkles className="w-4 h-4" /> Submit & get response</>
              }
            </button>
          </div>
          {formError && <p className="error-text">{formError}</p>}
        </form>
      </div>

      {/* AI response area — shown after submission */}
      {latestResponse && (
        <div className="space-y-3">
          {latestResponse.distressDetected && <CrisisCard />}
          <AIResponseCard
            emotion={latestResponse.emotion}
            aiResponse={latestResponse.aiResponse}
          />
        </div>
      )}

      {/* Mood trend chart */}
      {chartPoints.length > 1 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-700 mb-4">Mood over time</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartPoints} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis hide domain={[0, 10]} />
              <Tooltip content={<MoodTooltip />} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartPoints.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {Object.entries(EMOTION_CONFIG).map(([key, { emoji, label, color }]) => (
              <span key={key} className="flex items-center gap-1 text-xs text-slate-500">
                <span style={{ color }}>{emoji}</span> {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Entry list */}
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Past entries</h2>

        {error && <Alert type="error" message={error} />}

        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : entries.length === 0 ? (
          <div className="text-center py-10">
            <BookHeart className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No entries yet. Write your first one above.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => {
              const config = EMOTION_CONFIG[entry.emotion] || EMOTION_CONFIG.neutral;
              return (
                <div
                  key={entry._id}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{config.emoji}</span>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{config.label}</p>
                      <p className="text-xs text-slate-400">{formatDate(entry.createdAt)}</p>
                    </div>
                    {entry.distressDetected && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                        Support flagged
                      </span>
                    )}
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
              );
            })}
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
            <span className="text-sm text-slate-500">Page {page} of {pagination.pages}</span>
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
