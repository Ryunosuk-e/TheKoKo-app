import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Upload, 
  Plus, 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  AlertCircle,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import api from '../services/api';

export default function LecturerDashboard() {
  const [submissions, setSubmissions] = useState([]);
  const [stats, setStats] = useState({ total_submitted: 0, total_approved: 0, total_pending: 0, total_rejected: 0 });
  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [resourceType, setResourceType] = useState('document');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [subsRes, statsRes, coursesRes] = await Promise.all([
        api.get('/lecturer/submissions'),
        api.get('/lecturer/stats'),
        api.get('/courses')
      ]);

      if (subsRes.data.success) setSubmissions(subsRes.data.submissions || []);
      if (statsRes.data.success) setStats(statsRes.data.stats || {});
      if (coursesRes.data.success) {
        setCourses(coursesRes.data.courses || []);
        if (coursesRes.data.courses?.length > 0) {
          setSelectedCourse(coursesRes.data.courses[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load lecturer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // When course changes, load its topics
  useEffect(() => {
    if (!selectedCourse) return;
    async function loadTopics() {
      try {
        const res = await api.get(`/courses/${selectedCourse}`);
        if (res.data.success) {
          const allTopics = [];
          (res.data.modules || []).forEach(m => {
            (m.topics || []).forEach(t => allTopics.push(t));
          });
          (res.data.unassignedTopics || []).forEach(t => allTopics.push(t));
          setTopics(allTopics);
          if (allTopics.length > 0) {
            setSelectedTopic(allTopics[0].id);
          } else {
            setSelectedTopic('');
          }
        }
      } catch (err) {
        console.error('Failed to load course topics:', err);
      }
    }
    loadTopics();
  }, [selectedCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title || !selectedTopic) {
      setFormError('Please provide a title and select a course topic.');
      return;
    }

    if (!file && !resourceUrl) {
      setFormError('Please either upload a file or provide a resource link.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('course_id', selectedCourse);
      formData.append('topic_id', selectedTopic);
      formData.append('resource_type', resourceType);
      formData.append('notes', notes);
      if (resourceUrl) formData.append('resource_url', resourceUrl);
      if (file) formData.append('file', file);

      const res = await api.post('/lecturer/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setShowSubmitModal(false);
        setTitle('');
        setDescription('');
        setResourceUrl('');
        setFile(null);
        setNotes('');
        loadData();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-700/60 border border-purple-500/30 text-purple-200 text-xs font-semibold">
            <Award className="w-3.5 h-3.5" />
            <span>Lecturer Contribution Portal</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Share Academic Materials with Students
          </h1>
          <p className="text-xs sm:text-sm text-purple-200 leading-relaxed">
            Upload your monographs, syllabus lecture notes, and recommended external links. Once approved by the administrator, they will be highlighted with the prominent <strong>"From Lecturer"</strong> badge.
          </p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-6 py-3.5 rounded-2xl bg-white text-purple-900 hover:bg-purple-50 font-bold text-xs shadow-lg hover:shadow-xl transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4 text-purple-700" />
          <span>Submit New Material</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Submitted</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.total_submitted || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-emerald-600">Approved & Live</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stats.total_approved || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-amber-600">Pending Review</span>
          <p className="text-2xl font-black text-amber-600 mt-1">{stats.total_pending || 0}</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-red-500">Rejected / Feedback</span>
          <p className="text-2xl font-black text-red-500 mt-1">{stats.total_rejected || 0}</p>
        </div>
      </div>

      {/* Submissions List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Your Submitted Resources</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track the review progress and administrative feedback for your materials
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-3">
            <Award className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No materials submitted yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Contribute lecture notes, monographs, or external videos to guide students through course topics.
            </p>
            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold shadow hover:bg-purple-700 transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Submit First Material</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {submissions.map((sub) => (
              <div key={sub.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                      {sub.course_code}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600 font-medium">{sub.topic_title}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {sub.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2">
                    {sub.description}
                  </p>

                  {sub.review_comment && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                      <strong>Admin Feedback:</strong> {sub.review_comment}
                    </p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                  {sub.status === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved & Published
                    </span>
                  )}
                  {sub.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      In Review Queue
                    </span>
                  )}
                  {sub.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-bold">
                      <XCircle className="w-3.5 h-3.5" />
                      Requires Revision
                    </span>
                  )}

                  <a
                    href={sub.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-brand-600 hover:underline flex items-center gap-1"
                  >
                    <span>View File / Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-bold text-slate-900">Submit Learning Material</h3>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CSC 301 Comprehensive Lecture Notes: AVL Trees & Rotations"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-purple-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Select Course
                  </label>
                  <select
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:border-purple-600 focus:outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.course_code}: {c.course_title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Select Topic
                  </label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:border-purple-600 focus:outline-none"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.topic_title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Resource Type
                </label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:border-purple-600 focus:outline-none"
                >
                  <option value="document">Lecture Notes / Document (PDF)</option>
                  <option value="video">Recorded Video Lecture / Tutorial</option>
                  <option value="tutorial">Interactive Tutorial / Code Guide</option>
                  <option value="academic_paper">Academic Research Publication</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Upload File (PDF, Slides, DOCX)
                </label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                />
              </div>

              <div className="text-center text-xs text-slate-400 font-semibold">— OR PROVIDE URL —</div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  External Resource URL
                </label>
                <input
                  type="url"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="e.g. https://youtube.com/watch?v=... or Google Drive link"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-purple-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description & Key Takeaways
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain why students should study this material for this topic..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 text-sm focus:border-purple-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow disabled:opacity-50"
                >
                  {submitting ? 'Uploading & Submitting...' : 'Submit for Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
