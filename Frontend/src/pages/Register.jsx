import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  UserPlus, 
  AlertCircle, 
  Building2, 
  BookOpen, 
  Award, 
  Mail, 
  Lock, 
  User, 
  Layers, 
  ArrowRight,
  GraduationCap
} from 'lucide-react';
import api from '../services/api';

export default function Register() {
  const [role, setRole] = useState('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [level, setLevel] = useState('300');
  const [matricNo, setMatricNo] = useState('');
  const [universities, setUniversities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadUniversities() {
      try {
        const res = await api.get('/universities');
        if (res.data.success) {
          setUniversities(res.data.universities || []);
          if (res.data.universities?.length > 0) {
            setUniversityId(res.data.universities[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load universities:', err);
      }
    }
    loadUniversities();
  }, []);

  useEffect(() => {
    if (!universityId) return;
    async function loadDepartments() {
      try {
        const res = await api.get(`/universities/${universityId}`);
        if (res.data.success) {
          setDepartments(res.data.departments || []);
          if (res.data.departments?.length > 0) {
            setDepartmentId(res.data.departments[0].id);
          } else {
            setDepartmentId('');
          }
        }
      } catch (err) {
        console.error('Failed to load departments:', err);
      }
    }
    loadDepartments();
  }, [universityId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await register({
        full_name: fullName,
        email,
        password,
        role,
        university_id: universityId,
        department_id: departmentId,
        level: role === 'student' ? level : null,
        matric_or_staff_no: matricNo
      });

      if (user.role === 'lecturer') {
        navigate('/lecturer/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const levels = ['100', '200', '300', '400', '500'];

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-8 px-4 sm:px-6">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200/80 shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-indigo-400/20 to-brand-400/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Tab Toggle: [ Sign in | Sign up ] (Learnzilla style) */}
        <div className="flex bg-slate-100 p-1 rounded-2xl max-w-xs mx-auto border border-slate-200/60">
          <Link
            to="/login"
            className="flex-1 py-2 text-xs font-bold rounded-xl text-slate-500 hover:text-slate-800 text-center transition-all"
          >
            Sign in
          </Link>
          <button
            type="button"
            className="flex-1 py-2 text-xs font-bold rounded-xl bg-white text-brand-700 shadow-sm transition-all"
          >
            Sign up
          </button>
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white mx-auto flex items-center justify-center shadow-lg shadow-brand-500/25">
            <UserPlus className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">
            Create an Account ✨
          </h2>
          <p className="text-xs text-slate-500">
            Join thousands of university students discovering the real koko of their courses
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Role Selector Tabs */}
        <div>
          <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
            I am registering as:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                role === 'student'
                  ? 'border-brand-600 bg-brand-50/80 text-brand-700 ring-2 ring-brand-500/20 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>University Student</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('lecturer')}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                role === 'lecturer'
                  ? 'border-purple-600 bg-purple-50/80 text-purple-700 ring-2 ring-purple-500/20 shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Faculty Lecturer</span>
            </button>
          </div>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Femi Adebayo"
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 text-sm text-slate-900 focus:outline-none transition-all placeholder:text-slate-400 bg-slate-50/50 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@unilag.edu.ng"
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 text-sm text-slate-900 focus:outline-none transition-all placeholder:text-slate-400 bg-slate-50/50 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 text-sm text-slate-900 focus:outline-none transition-all bg-slate-50/50 focus:bg-white"
              />
            </div>
          </div>

          {/* Academic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                University
              </label>
              <select
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                required
                className="w-full px-3 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50/50 focus:bg-white focus:border-brand-600 focus:outline-none"
              >
                {universities.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.code || u.short_code} - {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                required
                className="w-full px-3 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 bg-slate-50/50 focus:bg-white focus:border-brand-600 focus:outline-none"
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Academic Level Pill Selector (Learnzilla style) */}
          {role === 'student' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2">
                Select Your Level
              </label>
              <div className="grid grid-cols-5 gap-2">
                {levels.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      level === lvl
                        ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-500/25'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lvl}L
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              {role === 'student' ? 'Matriculation Number' : 'Staff Identification ID'}
            </label>
            <input
              type="text"
              value={matricNo}
              onChange={(e) => setMatricNo(e.target.value)}
              placeholder={role === 'student' ? 'e.g. 190805044' : 'e.g. UNILAG/STAFF/339'}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 text-sm text-slate-900 focus:outline-none transition-all placeholder:text-slate-400 bg-slate-50/50 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-bold text-sm shadow-lg shadow-brand-500/25 hover:shadow-xl disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Creating your account...</span>
            ) : (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
}
