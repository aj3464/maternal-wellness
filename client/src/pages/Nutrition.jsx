import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import { Salad, RefreshCw, AlertCircle, ChevronRight } from 'lucide-react';

function MarkdownText({ text }) {
  // Simple renderer: bold, headings, line breaks
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />;

        // Heading (## or **text**)
        if (line.startsWith('## ') || line.startsWith('# ')) {
          return (
            <h3 key={i} className="font-semibold text-slate-800 text-sm mt-3 first:mt-0">
              {line.replace(/^#+\s/, '')}
            </h3>
          );
        }

        // Bold heading (**text**)
        if (/^\*\*.*\*\*$/.test(line.trim())) {
          return (
            <h3 key={i} className="font-semibold text-slate-800 text-sm mt-3 first:mt-0">
              {line.replace(/\*\*/g, '')}
            </h3>
          );
        }

        // List item
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          return (
            <div key={i} className="flex gap-2 text-sm text-slate-700">
              <ChevronRight className="w-3.5 h-3.5 text-teal-500 flex-shrink-0 mt-0.5" />
              <span dangerouslySetInnerHTML={{ __html: line.replace(/^[-*]\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            </div>
          );
        }

        // Numbered list
        if (/^\d+\.\s/.test(line.trim())) {
          return (
            <div key={i} className="flex gap-2 text-sm text-slate-700">
              <span className="text-teal-600 font-medium flex-shrink-0 w-4">{line.match(/^\d+/)?.[0]}.</span>
              <span dangerouslySetInnerHTML={{ __html: line.replace(/^\d+\.\s/, '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
            </div>
          );
        }

        // Regular line with inline bold
        return (
          <p
            key={i}
            className="text-sm text-slate-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
          />
        );
      })}
    </div>
  );
}

export default function Nutrition() {
  const { user } = useAuth();
  const [advice,   setAdvice]   = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [generated, setGenerated] = useState(false);

  const isProfileComplete = user?.height && user?.age;

  async function generatePlan() {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/ai/nutrition');
      setAdvice(res.data.data.advice);
      setGenerated(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to generate nutrition plan. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
          <Salad className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Nutrition Advisor</h1>
          <p className="text-sm text-slate-500">
            Personalised 7-day meal plan for Trimester {user?.trimester}
          </p>
        </div>
      </div>

      {/* Profile summary */}
      <div className="card bg-green-50 border-green-100">
        <p className="text-sm font-semibold text-slate-700 mb-2">Your profile used for this plan</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Trimester</span>
            <span className="font-medium text-slate-700">{user?.trimester || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Height</span>
            <span className="font-medium text-slate-700">{user?.height ? `${user.height} cm` : '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Age</span>
            <span className="font-medium text-slate-700">{user?.age || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Restrictions</span>
            <span className="font-medium text-slate-700 text-right">
              {user?.dietaryRestrictions?.filter(r => r !== 'none').join(', ') || 'None'}
            </span>
          </div>
        </div>
        {!isProfileComplete && (
          <div className="flex items-center gap-2 mt-3 text-amber-600 text-xs bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            Please add your height and age in Profile for a personalised plan.
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">
          AI-generated guidance only. Always consult your doctor or a registered dietitian before making dietary changes during pregnancy.
        </p>
      </div>

      {/* Generate button */}
      <button
        onClick={generatePlan}
        disabled={loading || !isProfileComplete}
        className="btn-primary w-full"
      >
        {loading ? (
          <><Spinner size="sm" /> Generating your meal plan...</>
        ) : generated ? (
          <><RefreshCw className="w-4 h-4" /> Regenerate meal plan</>
        ) : (
          <><Salad className="w-4 h-4" /> Generate my 7-day meal plan</>
        )}
      </button>

      {error && <Alert type="error" message={error} />}

      {/* Meal plan output */}
      {advice && !loading && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700">Your personalised meal plan</h2>
            <span className="text-xs text-teal-600 bg-teal-50 px-2 py-1 rounded-full font-medium">
              Trimester {user?.trimester}
            </span>
          </div>
          <MarkdownText text={advice} />
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="card space-y-3 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={`h-3 bg-slate-100 rounded ${i % 3 === 0 ? 'w-1/3' : 'w-full'}`} />
          ))}
        </div>
      )}
    </div>
  );
}
