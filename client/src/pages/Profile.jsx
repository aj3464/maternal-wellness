import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import { User, Save } from 'lucide-react';

const DIETARY_OPTIONS = [
  { value: 'none',                  label: 'No restrictions' },
  { value: 'vegetarian',            label: 'Vegetarian' },
  { value: 'vegan',                 label: 'Vegan' },
  { value: 'lactose-intolerant',    label: 'Lactose intolerant' },
  { value: 'gluten-free',           label: 'Gluten free' },
  { value: 'gestational-diabetes',  label: 'Gestational diabetes' },
];

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name:                '',
    age:                 '',
    height:              '',
    trimester:           1,
    weightUnit:          'kg',
    dietaryRestrictions: ['none'],
  });
  const [status, setStatus]   = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  // Populate form once user is available from AuthContext
  useEffect(() => {
    if (!user) return;
    setForm({
      name:                user.name                || '',
      age:                 user.age                 || '',
      height:              user.height              || '',
      trimester:           user.trimester           || 1,
      weightUnit:          user.weightUnit          || 'kg',
      dietaryRestrictions: user.dietaryRestrictions || ['none'],
    });
  }, [user]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleDietary(value) {
    setForm((prev) => {
      const current = prev.dietaryRestrictions;
      if (value === 'none') return { ...prev, dietaryRestrictions: ['none'] };
      const without = current.filter((v) => v !== 'none');
      return {
        ...prev,
        dietaryRestrictions: without.includes(value)
          ? without.filter((v) => v !== value)
          : [...without, value],
      };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await api.put('/user/profile', {
        ...form,
        age:       form.age    ? Number(form.age)    : undefined,
        height:    form.height ? Number(form.height) : undefined,
        trimester: Number(form.trimester),
      });
      // Handle both envelope shapes: { data: { user } } and { user }
      const updatedUser = res.data?.data?.user || res.data?.user;
      if (updatedUser) updateUser(updatedUser);
      setStatus({ type: 'success', message: 'Profile updated successfully!' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.error?.message || 'Failed to update profile.',
      });
    } finally {
      setLoading(false);
    }
  }

  // Show spinner while user hasn't loaded yet
  if (!user) {
    return (
      <div className="flex items-center justify-center h-48">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
          <User className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Your Profile</h1>
          <p className="text-sm text-slate-500">Keep your details up to date for accurate guidance</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert type={status.type} message={status.message} />

          <div>
            <label className="label">Full name</label>
            <input
              className="input"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Age</label>
              <input
                className="input"
                name="age"
                type="number"
                value={form.age}
                onChange={handleChange}
                min={10}
                max={60}
              />
            </div>
            <div>
              <label className="label">Height (cm)</label>
              <input
                className="input"
                name="height"
                type="number"
                value={form.height}
                onChange={handleChange}
                min={50}
                max={250}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Current trimester</label>
              <select
                className="input"
                name="trimester"
                value={form.trimester}
                onChange={handleChange}
              >
                <option value={1}>1st Trimester</option>
                <option value={2}>2nd Trimester</option>
                <option value={3}>3rd Trimester</option>
              </select>
            </div>
            <div>
              <label className="label">Weight unit</label>
              <select
                className="input"
                name="weightUnit"
                value={form.weightUnit}
                onChange={handleChange}
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="lb">Pounds (lb)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Dietary restrictions</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleDietary(value)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    form.dietaryRestrictions.includes(value)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <Spinner size="sm" /> : <><Save className="w-4 h-4" /> Save changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}
