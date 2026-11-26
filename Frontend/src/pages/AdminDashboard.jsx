import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Award, 
  Clock, 
  ExternalLink, 
  Building2, 
  BookOpen, 
  Layers, 
  Search,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [queue, setQueue] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [reviewComment, setReviewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [filterSource, setFilterSource] = useState('');
  const [modalType, setModalType] = useState(null); // 'approve' | 'reject'

  const loadData = async () => {
    try {
      setLoading(true);
      const [overRes, queueRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get(`/admin/review-queue${filterSource ? `?source_type=${filterSource}` : ''}`)
      ]);

      if (overRes.data.success) setOverview(overRes.data);
      if (queueRes.data.success) setQueue(queueRes.data.resources || []);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterSource]);

  const handleApprove = async () => {
    if (!selectedItem) return;
    try {
      setActionLoading(true);
      const res = await api.post(`/admin/resources/${selectedItem.id}/approve`, {
        review_comment: reviewComment || 'Verified educational accuracy and approved for publication.'
      });
      if (res.data.success) {
        setSelectedItem(null);
        setModalType(null);
        setReviewComment('');
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedItem) return;
    try {
      setActionLoading(true);
      const res = await api.post(`/admin/resources/${selectedItem.id}/reject`, {
        review_comment: reviewComment || 'Does not meet curriculum requirements.'
      });
      if (res.data.success) {
        setSelectedItem(null);
        setModalType(null);
        setReviewComment('');
        loadData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Academic Administrator Central Command</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Curriculum & Resource Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Review discovered internet learning materials and faculty submissions before they are published to students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/discovery"
            className="px-5 py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Run Discovery Studio</span>
          </Link>
          <Link
            to="/admin/courses"
            className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>Manage Courses</span>
          </Link>
          <Link
            to="/admin/universities"
            className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4" />
            <span>Universities</span>
          </Link>
        </div>
      </div>

      {/* Overview Stat Counters */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Universities</span>
            <p className="text-xl font-black text-slate-900 mt-1">{overview.stats?.total_universities || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Courses</span>
            <p className="text-xl font-black text-slate-900 mt-1">{overview.stats?.total_courses || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Topics</span>
            <p className="text-xl font-black text-slate-900 mt-1">{overview.stats?.total_topics || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-amber-600">Pending Reviews</span>
            <p className="text-xl font-black text-amber-600 mt-1">{overview.stats?.pending_reviews_count || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-emerald-600">Approved Live</span>
            <p className="text-xl font-black text-emerald-600 mt-1">{overview.stats?.total_approved_resources || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-purple-600">Lecturer Notes</span>
            <p className="text-xl font-black text-purple-600 mt-1">{overview.stats?.lecturer_resources_count || 0}</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-brand-600">Students</span>
            <p className="text-xl font-black text-brand-600 mt-1">{overview.stats?.total_students || 0}</p>
          </div>
        </div>
      )}

      {/* Review Queue Table / Cards */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">Resource Review Queue</h2>
              <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                {queue.length} Pending
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect candidates discovered across the internet or submitted by university lecturers
            </p>
          </div>

          {/* Filter by source */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterSource('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterSource === '' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All ({queue.length})
            </button>
            <button
              onClick={() => setFilterSource('external_discovered')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterSource === 'external_discovered' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Web Discovered
            </button>
            <button
              onClick={() => setFilterSource('lecturer_upload')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterSource === 'lecturer_upload' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              From Lecturers
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading review queue...</div>
        ) : queue.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">Review Queue is Clear!</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              All discovered educational materials and lecturer submissions have been reviewed and processed.
            </p>
            <Link
              to="/admin/discovery"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Discover More Resources</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {queue.map((item) => (
              <div
                key={item.id}
                className={`p-6 rounded-3xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  item.is_from_lecturer
                    ? 'border-purple-200 bg-purple-50/20'
                    : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {item.is_from_lecturer ? (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold">
                        <Award className="w-3 h-3" />
                        Lecturer Submission: {item.lecturer_name}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                        <Sparkles className="w-3 h-3" />
                        Intelligent Web Discovery
                      </span>
                    )}

                    <span className="font-bold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded-full">
                      {item.course_code}: {item.topic_title}
                    </span>

                    <span className="capitalize text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                      {item.resource_type}
                    </span>

                    {item.relevance_score && (
                      <span className="text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">
                        {Math.round(item.relevance_score)}% Match
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                    <span><strong>Source:</strong> {item.source_name}</span>
                    <a
                      href={item.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-600 font-semibold hover:underline flex items-center gap-1"
                    >
                      <span>Inspect Resource</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Review Action Buttons */}
                <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                  <button
                    onClick={() => { setSelectedItem(item); setModalType('reject'); setReviewComment(''); }}
                    className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors flex items-center gap-1"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>

                  <button
                    onClick={() => { setSelectedItem(item); setModalType('approve'); setReviewComment('Verified high educational quality and alignment with course outline.'); }}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Publish</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval / Rejection Modal */}
      {modalType && selectedItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {modalType === 'approve' ? 'Approve & Publish Resource' : 'Reject Resource'}
              </h3>
              <button onClick={() => { setModalType(null); setSelectedItem(null); }} className="text-slate-400 text-sm">✕</button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-800 line-clamp-1">{selectedItem.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{selectedItem.course_code} • {selectedItem.topic_title}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {modalType === 'approve' ? 'Approval Audit Comment' : 'Rejection Reason / Feedback to Lecturer'}
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={modalType === 'approve' ? 'e.g. Verified syllabus alignment.' : 'e.g. Material lacks depth on AVL rotations or link is inaccessible.'}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => { setModalType(null); setSelectedItem(null); }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              {modalType === 'approve' ? (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleApprove}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow disabled:opacity-50"
                >
                  {actionLoading ? 'Approving...' : 'Confirm & Publish'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleReject}
                  className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow disabled:opacity-50"
                >
                  {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
