import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/ui/Spinner';
import { Baby, RefreshCw, AlertCircle, ChevronRight, Sparkles } from 'lucide-react';

const TRIMESTER_OVERVIEW = {
  1: {
    title:    'First Trimester — Weeks 1 to 12',
    color:    'bg-rose-50 border-rose-200',
    badge:    'bg-rose-100 text-rose-700',
    highlights: [
      'Your baby grows from a single cell to the size of a lime',
      'Major organs, brain, and spinal cord begin forming',
      'Morning sickness and fatigue are very common and normal',
      'Folic acid is critical — take it every day',
      'First prenatal appointment usually happens around week 8',
    ],
  },
  2: {
    title:    'Second Trimester — Weeks 13 to 26',
    color:    'bg-amber-50 border-amber-200',
    badge:    'bg-amber-100 text-amber-700',
    highlights: [
      'Most women feel more energetic and less nauseous',
      'Baby starts moving — you may feel first kicks around week 18–20',
      'Anatomy scan (anomaly scan) is done around weeks 18–22',
      'Your belly becomes visibly rounder as the baby grows rapidly',
      'Iron and calcium needs increase significantly this trimester',
    ],
  },
  3: {
    title:    'Third Trimester — Weeks 27 to 40',
    color:    'bg-teal-50 border-teal-200',
    badge:    'bg-teal-100 text-teal-700',
    highlights: [
      'Baby gains most of their weight and prepares for birth',
      'You may experience Braxton Hicks contractions',
      'Sleep becomes more difficult — try sleeping on your left side',
      'Prepare your hospital bag and birth plan',
      'Weekly or bi-weekly prenatal visits are common in this trimester',
    ],
  },
};

function MarkdownSection({ text }) {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1.5" />;
        if (line.startsWith('**') && line.endsWith('**')) {
          return (
            <h3 key={i} className="font-semibold text-slate-800 text-sm mt-4 first:mt-0">
              {line.replace(/\*\*/g, '')}
            </h3>
          );
        }
        if (/^##?\s/.test(line)) {
          return (
            <h3 key={i} className="font-semibold text-slate-800 text-sm mt-4 first:mt-0">
              {line.replace(/^##?\s/, '')}
            </h3>
          );
        }
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          return (
            <div key={i} className="flex gap-2 text-sm text-slate-700">
              <ChevronRight className="w-3.5 h-3.5 text-teal-500 flex-shrink-0 mt-0.5" />
              <span dangerouslySetInnerHTML={{
                __html: line.replace(/^[-*]\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              }} />
            </div>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <div key={i} className="flex gap-2 text-sm text-slate-700">
              <span className="text-teal-600 font-medium w-4 flex-shrink-0">{line.match(/^\d+/)?.[0]}.</span>
              <span dangerouslySetInnerHTML={{
                __html: line.replace(/^\d+\.\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              }} />
            </div>
          );
        }
        return (
          <p
            key={i}
            className="text-sm text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            }}
          />
        );
      })}
    </div>
  );
}

export default function Guidance() {
  const { user } = useAuth();
  const trimester = user?.trimester || 1;
  const overview  = TRIMESTER_OVERVIEW[trimester];

  const [advice,   setAdvice]   = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [loaded,   setLoaded]   = useState(false);

  async function fetchRecommendations() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/ai/recommendations');
      setAdvice(res.data.data.advice);
      setLoaded(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchRecommendations(); }, []);

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
          <Baby className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Trimester Guidance</h1>
          <p className="text-sm text-slate-500">Personalised to your {trimester === 1 ? '1st' : trimester === 2 ? '2nd' : '3rd'} trimester</p>
        </div>
      </div>

      {/* Trimester overview — static, always shown */}
      <div className={`card border ${overview.color}`}>
        <div className="flex items-center gap-2 mb-4">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${overview.badge}`}>
            {overview.title}
          </span>
        </div>
        <div className="space-y-2">
          {overview.highlights.map((h, i) => (
            <div key={i} className="flex gap-2 text-sm text-slate-700">
              <ChevronRight className="w-3.5 h-3.5 text-teal-500 flex-shrink-0 mt-0.5" />
              {h}
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600" />
            <h2 className="text-sm font-semibold text-slate-700">
              AI-personalised guidance for this week
            </h2>
          </div>
          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="btn-secondary flex items-center gap-1.5 py-1.5 px-3 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5 mb-4">
          <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">
            AI-generated guidance only. Always consult your healthcare provider for medical advice.
          </p>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[...Array(8)].map((_, i) => (
              <div key={i} className={`h-3 bg-slate-100 rounded ${i % 4 === 0 ? 'w-2/5' : 'w-full'}`} />
            ))}
          </div>
        ) : advice ? (
          <MarkdownSection text={advice} />
        ) : (
          <div className="text-center py-8">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Click Refresh to load your personalised guidance</p>
          </div>
        )}
      </div>
    </div>
  );
}
