import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Alert from '../components/ui/Alert';
import Spinner from '../components/ui/Spinner';
import { Baby } from 'lucide-react';

const DIETARY_OPTIONS = [
  { value: 'none',                label: 'No restrictions' },
  { value: 'vegetarian',          label: 'Vegetarian' },
  { value: 'vegan',               label: 'Vegan' },
  { value: 'lactose-intolerant',  label: 'Lactose intolerant' },
  { value: 'gluten-free',         label: 'Gluten free' },
  { value: 'gestational-diabetes',label: 'Gestational diabetes' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    height: '',
    trimester: '1',
    weightUnit: 'kg',
    dietaryRestrictions: ['none'],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        age: form.age ? Number(form.age) : undefined,
        height: form.height ? Number(form.height) : undefined,
        trimester: Number(form.trimester),
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-teal-600 rounded-2xl items-center justify-center mb-4">
            <Baby className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Create your account</h1>
          <p className="text-slate-500 mt-1 text-sm">Your wellness journey starts here</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Alert type="error" message={error} />

            {/* Name + Email */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full name</label>
                <input
                  className="input"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Priya Sharma"
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  className="input"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="priya@email.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <input
                className="input"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                required
                minLength={8}
              />
            </div>

            {/* Age + Height */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Age</label>
                <input
                  className="input"
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="28"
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
                  placeholder="162"
                  min={50}
                  max={250}
                />
              </div>
            </div>

            {/* Trimester + Weight unit */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Trimester</label>
                <select className="input" name="trimester" value={form.trimester} onChange={handleChange}>
                  <option value="1">1st Trimester</option>
                  <option value="2">2nd Trimester</option>
                  <option value="3">3rd Trimester</option>
                </select>
              </div>
              <div>
                <label className="label">Weight unit</label>
                <select className="input" name="weightUnit" value={form.weightUnit} onChange={handleChange}>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="lb">Pounds (lb)</option>
                </select>
              </div>
            </div>

            {/* Dietary restrictions */}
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

            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
              {loading ? <Spinner size="sm" /> : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-600 font-medium hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
