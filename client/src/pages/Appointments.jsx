import { useEffect, useState } from 'react';
import api from '../services/api';
import { formatDate, daysUntil } from '../utils/format';
import Spinner from '../components/ui/Spinner';
import Alert from '../components/ui/Alert';
import {
  CalendarCheck, Plus, Pencil, Trash2, Clock,
  MapPin, Stethoscope, X, Save,
} from 'lucide-react';

const TYPES = [
  { value: 'checkup',      label: 'Routine checkup'  },
  { value: 'ultrasound',   label: 'Ultrasound'        },
  { value: 'blood-test',   label: 'Blood test'        },
  { value: 'consultation', label: 'Consultation'      },
  { value: 'other',        label: 'Other'             },
];

const TYPE_COLORS = {
  checkup:      'bg-teal-50   text-teal-700   border-teal-200',
  ultrasound:   'bg-purple-50 text-purple-700 border-purple-200',
  'blood-test': 'bg-red-50    text-red-700    border-red-200',
  consultation: 'bg-blue-50   text-blue-700   border-blue-200',
  other:        'bg-slate-50  text-slate-700  border-slate-200',
};

const EMPTY_FORM = {
  doctorName: '', clinic: '', type: 'checkup', dateTime: '', notes: '',
};

function CountdownBadge({ dateTime }) {
  const days = daysUntil(dateTime);
  if (days < 0)   return <span className="text-xs text-slate-400">Past</span>;
  if (days === 0) return <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Today!</span>;
  if (days === 1) return <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Tomorrow</span>;
  if (days <= 7)  return <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">In {days} days</span>;
  return <span className="text-xs text-slate-500">In {days} days</span>;
}

function AppointmentModal({ appt, onClose, onSave }) {
  const isEdit = !!appt?._id;
  const [form, setForm] = useState(
    isEdit
      ? {
          doctorName: appt.doctorName,
          clinic:     appt.clinic || '',
          type:       appt.type,
          dateTime:   new Date(appt.dateTime).toISOString().slice(0, 16),
          notes:      appt.notes || '',
        }
      : EMPTY_FORM
  );
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  function handleChange(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.doctorName || !form.dateTime) {
      setError('Doctor name and date/time are required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/appointments/${appt._id}`, form);
      } else {
        await api.post('/appointments', form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to save appointment');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">
            {isEdit ? 'Edit appointment' : 'New appointment'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && <Alert type="error" message={error} />}

          <div>
            <label className="label">Doctor name</label>
            <input
              className="input"
              name="doctorName"
              value={form.doctorName}
              onChange={handleChange}
              placeholder="Dr. Priya Sharma"
              required
            />
          </div>

          <div>
            <label className="label">Clinic / Hospital</label>
            <input
              className="input"
              name="clinic"
              value={form.clinic}
              onChange={handleChange}
              placeholder="Apollo Clinic, Bangalore"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Type</label>
              <select className="input" name="type" value={form.type} onChange={handleChange}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Date & time</label>
              <input
                className="input"
                type="datetime-local"
                name="dateTime"
                value={form.dateTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input resize-none"
              name="notes"
              rows={2}
              value={form.notes}
              onChange={handleChange}
              placeholder="Bring previous reports, ask about birth plan..."
              maxLength={500}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1">
              {loading ? <Spinner size="sm" /> : <><Save className="w-4 h-4" /> Save</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [editAppt,     setEditAppt]     = useState(null);
  const [deletingId,   setDeletingId]   = useState(null);
  const [filter,       setFilter]       = useState('all'); // 'all' | 'upcoming'

  async function fetchAppointments() {
    setLoading(true);
    setError('');
    try {
      const params = filter === 'upcoming' ? '?upcoming=true' : '';
      const res = await api.get(`/appointments${params}`);
      setAppointments(res.data.data.appointments);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAppointments(); }, [filter]);

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  }

  function openCreate() { setEditAppt(null);  setShowModal(true); }
  function openEdit(a)   { setEditAppt(a);    setShowModal(true); }
  function closeModal()  { setShowModal(false); setEditAppt(null); }

  function handleSaved() {
    closeModal();
    fetchAppointments();
  }

  const upcoming = appointments.filter((a) => daysUntil(a.dateTime) >= 0);
  const past     = appointments.filter((a) => daysUntil(a.dateTime) < 0);

  return (
    <div className="max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
            <CalendarCheck className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Appointments</h1>
            <p className="text-sm text-slate-500">Track your prenatal visits</p>
          </div>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> New
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {['all', 'upcoming'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : appointments.length === 0 ? (
        <div className="card text-center py-14">
          <CalendarCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No appointments yet</p>
          <p className="text-slate-400 text-sm mt-1">Add your first prenatal appointment above</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Upcoming */}
          {upcoming.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Upcoming ({upcoming.length})
              </p>
              <div className="space-y-3">
                {upcoming.map((appt) => (
                  <AppointmentCard
                    key={appt._id}
                    appt={appt}
                    onEdit={() => openEdit(appt)}
                    onDelete={() => handleDelete(appt._id)}
                    deleting={deletingId === appt._id}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Past */}
          {filter === 'all' && past.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                Past ({past.length})
              </p>
              <div className="space-y-3 opacity-60">
                {past.map((appt) => (
                  <AppointmentCard
                    key={appt._id}
                    appt={appt}
                    onEdit={() => openEdit(appt)}
                    onDelete={() => handleDelete(appt._id)}
                    deleting={deletingId === appt._id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <AppointmentModal
          appt={editAppt}
          onClose={closeModal}
          onSave={handleSaved}
        />
      )}
    </div>
  );
}

function AppointmentCard({ appt, onEdit, onDelete, deleting }) {
  return (
    <div className="card p-4 flex gap-4 items-start">
      {/* Date block */}
      <div className="flex-shrink-0 w-12 text-center bg-slate-50 rounded-xl py-2 border border-slate-100">
        <p className="text-xs text-slate-500 font-medium">
          {new Date(appt.dateTime).toLocaleDateString('en-IN', { month: 'short' })}
        </p>
        <p className="text-lg font-bold text-slate-800 leading-tight">
          {new Date(appt.dateTime).getDate()}
        </p>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-slate-800 text-sm">{appt.doctorName}</p>
          <span className={`text-xs border px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[appt.type] || TYPE_COLORS.other}`}>
            {TYPES.find((t) => t.value === appt.type)?.label || appt.type}
          </span>
          <CountdownBadge dateTime={appt.dateTime} />
        </div>
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          {appt.clinic && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="w-3 h-3" /> {appt.clinic}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="w-3 h-3" />
            {new Date(appt.dateTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        {appt.notes && (
          <p className="text-xs text-slate-400 mt-1.5 truncate">{appt.notes}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-1 flex-shrink-0">
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          disabled={deleting}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          {deleting ? <Spinner size="sm" /> : <Trash2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
