import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDate, formatWeight, daysUntil } from '../utils/format';
import Spinner from '../components/ui/Spinner';
import {
  BookHeart, Weight, Salad, MessageCircleHeart,
  CalendarCheck, Baby, TrendingUp, Smile,
} from 'lucide-react';

const TRIMESTER_INFO = {
  1: { label: '1st Trimester', weeks: 'Weeks 1–12',  color: 'bg-rose-50  text-rose-700  border-rose-200'  },
  2: { label: '2nd Trimester', weeks: 'Weeks 13–26', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  3: { label: '3rd Trimester', weeks: 'Weeks 27–40', color: 'bg-teal-50  text-teal-700  border-teal-200'  },
};

const quickLinks = [
  { to: '/journal',      label: 'Write in journal',  icon: BookHeart,          color: 'bg-rose-50   text-rose-600'   },
  { to: '/weight',       label: 'Log weight',         icon: Weight,             color: 'bg-blue-50   text-blue-600'   },
  { to: '/nutrition',    label: 'Nutrition advice',   icon: Salad,              color: 'bg-green-50  text-green-600'  },
  { to: '/companion',    label: 'Chat with AI',       icon: MessageCircleHeart, color: 'bg-purple-50 text-purple-600' },
  { to: '/appointments', label: 'Appointments',       icon: CalendarCheck,      color: 'bg-amber-50  text-amber-600'  },
  { to: '/guidance',     label: 'Trimester tips',     icon: Baby,               color: 'bg-teal-50   text-teal-600'   },
];

function StatCard({ icon: Icon, iconColor, label, value, sub, to, loading }) {
  const inner = (
    <div className="card flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
        {loading ? (
          <Spinner size="sm" className="mt-1" />
        ) : (
          <>
            <p className="text-lg font-bold text-slate-800 mt-0.5 truncate">{value || '—'}</p>
            {sub && <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
          </>
        )}
      </div>
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

export default function Dashboard() {
  const { user } = useAuth();
  const trimesterInfo = TRIMESTER_INFO[user?.trimester || 1];

  const [latestWeight,    setLatestWeight]    = useState(null);
  const [latestEmotion,   setLatestEmotion]   = useState(null);
  const [nextAppointment, setNextAppointment] = useState(null);
  const [loadingWeight,   setLoadingWeight]   = useState(true);
  const [loadingEmotion,  setLoadingEmotion]  = useState(true);
  const [loadingAppt,     setLoadingAppt]     = useState(true);

  useEffect(() => {
    api.get('/weight/latest')
      .then((r) => setLatestWeight(r.data.data.entry))
      .catch(() => {})
      .finally(() => setLoadingWeight(false));

    // graceful fallback — journal/appointments built in Day 3 & 5
    api.get('/journal/latest')
      .then((r) => setLatestEmotion(r.data.data.entry))
      .catch(() => {})
      .finally(() => setLoadingEmotion(false));

    api.get('/appointments/next')
      .then((r) => setNextAppointment(r.data.data.appointment))
      .catch(() => {})
      .finally(() => setLoadingAppt(false));
  }, []);

  function weightDisplay() {
    if (!latestWeight) return null;
    return formatWeight(latestWeight.value, latestWeight.unit);
  }

  function appointmentDisplay() {
    if (!nextAppointment) return null;
    const days = daysUntil(nextAppointment.dateTime);
    if (days < 0)   return 'Appointment passed';
    if (days === 0) return 'Today!';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Good morning, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 mt-1">Here's your wellness overview for today.</p>
      </div>

      <div className={`inline-flex items-center gap-2 border rounded-xl px-4 py-2.5 text-sm font-medium ${trimesterInfo.color}`}>
        <Baby className="w-4 h-4" />
        {trimesterInfo.label} · {trimesterInfo.weeks}
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Your stats</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard
            icon={TrendingUp}
            iconColor="bg-blue-50 text-blue-600"
            label="Latest weight"
            value={weightDisplay()}
            sub={latestWeight ? formatDate(latestWeight.recordedAt) : 'No entries yet'}
            to="/weight"
            loading={loadingWeight}
          />
          <StatCard
            icon={Smile}
            iconColor="bg-rose-50 text-rose-600"
            label="Last mood"
            value={latestEmotion?.emotion
              ? latestEmotion.emotion.charAt(0).toUpperCase() + latestEmotion.emotion.slice(1)
              : null}
            sub={latestEmotion ? formatDate(latestEmotion.createdAt) : 'No journal entries yet'}
            to="/journal"
            loading={loadingEmotion}
          />
          <StatCard
            icon={CalendarCheck}
            iconColor="bg-amber-50 text-amber-600"
            label="Next appointment"
            value={appointmentDisplay()}
            sub={nextAppointment
              ? `${nextAppointment.doctorName} · ${formatDate(nextAppointment.dateTime)}`
              : 'No upcoming appointments'}
            to="/appointments"
            loading={loadingAppt}
          />
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Quick access</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {quickLinks.map(({ to, label, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="card flex items-center gap-3 hover:shadow-md transition-shadow p-4 group"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
