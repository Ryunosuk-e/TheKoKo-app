import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Building2, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Award, 
  Bookmark, 
  Sparkles,
  GraduationCap,
  ShieldCheck,
  Edit3,
  Calendar,
  Share2
} from 'lucide-react';
import api from '../services/api';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [level, setLevel] = useState(user?.level || '300');
  const [matricNo, setMatricNo] = useState(user?.matric_or_staff_no || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    try {
      setSaving(true);
      await updateProfile({
        full_name: fullName,
        level,
        matric_or_staff_no: matricNo,
        bio
      });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-16">
      {/* Profile Card Header (Inspired by Template 1 Screen 11) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden">
        
        {/* Cover Background */}
        <div className="h-32 sm:h-40 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-700 relative">
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold text-white uppercase tracking-wider">
              {user?.role === 'lecturer' ? 'Faculty Member' : 'University Scholar'}
            </span>
          </div>
        </div>

        {/* Profile Info Overlay */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-16 mb-4">
            
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900 border-4 border-white shadow-xl flex items-center justify-center text-white font-black text-3xl sm:text-4xl">
                {user?.full_name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white" title="Active">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Profile link copied to clipboard!');
                  }
                }}
                className="p-2.5 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                title="Share Profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className="px-4 py-2 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* User Names & University Affiliation */}
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {user?.full_name || 'Academic Scholar'}
            </h1>
            <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">{user?.department_name || 'Computer Science'}</span>
              <span>•</span>
              <span className="text-brand-600 font-bold">{user?.university_name || 'University of Lagos'}</span>
              <span>•</span>
              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono text-[11px]">
                {user?.matric_or_staff_no || '190805044'}
              </span>
            </p>
          </div>

          {/* Bio Snippet */}
          <p className="text-xs text-slate-600 mt-3 leading-relaxed max-w-xl">
            {user?.bio || 'Undergraduate student preparing for semester examinations with verified outlines and topic self-check assessments.'}
          </p>

          {/* Stats Bar (Template 1 Screen 11 Counters) */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100 text-center">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="block text-xl font-black text-brand-600">
                {user?.role === 'lecturer' ? '12' : '4'}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {user?.role === 'lecturer' ? 'Notes Shared' : 'Courses Enrolled'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="block text-xl font-black text-purple-600">
                85%
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Readiness Score
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="block text-xl font-black text-emerald-600">
                {user?.role === 'student' ? `${user?.level || '300'}L` : 'Faculty'}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Academic Rank
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Manage Account & Profile</h2>
          <p className="text-xs text-slate-500">
            Keep your university credentials and academic interests up to date.
          </p>
        </div>

        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{success}</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs rounded-2xl flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Full Legal Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:border-brand-600 focus:outline-none bg-slate-50/50 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                {user?.role === 'student' ? 'Academic Level' : 'Staff Rank'}
              </label>
              {user?.role === 'student' ? (
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-3 rounded-2xl border border-slate-200 text-xs font-semibold bg-white focus:border-brand-600 focus:outline-none"
                >
                  <option value="100">100 Level</option>
                  <option value="200">200 Level</option>
                  <option value="300">300 Level</option>
                  <option value="400">400 Level</option>
                  <option value="500">500 Level</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={level || ''}
                  onChange={(e) => setLevel(e.target.value)}
                  placeholder="e.g. Senior Lecturer"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:border-brand-600 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                {user?.role === 'student' ? 'Matriculation Number' : 'Staff Identification No'}
              </label>
              <input
                type="text"
                value={matricNo}
                onChange={(e) => setMatricNo(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-sm focus:border-brand-600 focus:outline-none bg-slate-50/50 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Academic Bio & Learning Goals
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Computer Science student passionate about data structures, algorithms, and distributed systems."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-xs focus:border-brand-600 focus:outline-none bg-slate-50/50 focus:bg-white leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl text-xs font-bold shadow-md shadow-brand-500/20 disabled:opacity-50 transition-all"
            >
              {saving ? 'Updating...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
