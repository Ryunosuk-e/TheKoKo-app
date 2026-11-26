import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  Layers, 
  Video, 
  FileText, 
  Code, 
  BookOpen, 
  ExternalLink,
  ArrowRight,
  RefreshCw,
  Building2
} from 'lucide-react';
import api from '../services/api';

export default function AdminDiscovery() {
  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [discovering, setDiscovering] = useState(false);
  const [discoveryResult, setDiscoveryResult] = useState(null);
  const [queueing, setQueueing] = useState(false);
  const [queueSuccess, setQueueSuccess] = useState('');
  const [batchRunning, setBatchRunning] = useState(false);

  // Load courses
  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await api.get('/courses');
        if (res.data.success) {
          setCourses(res.data.courses || []);
          if (res.data.courses?.length > 0) {
            setSelectedCourse(res.data.courses[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      }
    }
    loadCourses();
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
          setDiscoveryResult(null);
          setQueueSuccess('');
        }
      } catch (err) {
        console.error('Failed to load topics:', err);
      }
    }
    loadTopics();
  }, [selectedCourse]);

  const handleRunDiscovery = async () => {
    if (!selectedTopic) return;
    try {
      setDiscovering(true);
      setQueueSuccess('');
      const res = await api.get(`/discovery/topic/${selectedTopic}`);
      if (res.data.success) {
        setDiscoveryResult(res.data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Discovery failed.');
    } finally {
      setDiscovering(false);
    }
  };

  const handleQueueAll = async () => {
    if (!discoveryResult || !discoveryResult.candidates) return;
    try {
      setQueueing(true);
      const res = await api.post(`/discovery/topic/${selectedTopic}/queue`, {
        candidates: discoveryResult.candidates
      });
      if (res.data.success) {
        setQueueSuccess(res.data.message);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Queueing failed.');
    } finally {
      setQueueing(false);
    }
  };

  const handleBatchCourse = async () => {
    if (!selectedCourse) return;
    if (!confirm('Run batch discovery across all topics in this course outline?')) return;
    try {
      setBatchRunning(true);
      const res = await api.post(`/discovery/course/${selectedCourse}/batch`);
      if (res.data.success) {
        alert(res.data.message);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Batch discovery error.');
    } finally {
      setBatchRunning(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-brand-900 to-indigo-950 rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-700/60 border border-blue-500/30 text-blue-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Intelligent Resource Discovery Engine</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Automated Web Resource Discovery Studio
          </h1>
          <p className="text-xs sm:text-sm text-blue-200 leading-relaxed">
            Search YouTube, Crossref academic journals, arXiv, and authoritative interactive tutorials tailored to Nigerian university course outlines with automated relevance scoring.
          </p>
        </div>

        <button
          onClick={handleBatchCourse}
          disabled={batchRunning}
          className="px-5 py-3 rounded-2xl bg-white text-blue-950 hover:bg-blue-50 font-bold text-xs shadow-lg transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-brand-600 ${batchRunning ? 'animate-spin' : ''}`} />
          <span>{batchRunning ? 'Discovering Course...' : 'Batch Discover Course'}</span>
        </button>
      </div>

      {/* Control Panel */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Select Academic Course & Topic Outline</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Course Outline
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs bg-white focus:border-brand-600 focus:outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.university_code} • {c.course_code}: {c.course_title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Target Topic
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs bg-white focus:border-brand-600 focus:outline-none"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.topic_title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={handleRunDiscovery}
            disabled={discovering || !selectedTopic}
            className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{discovering ? 'Executing Multi-Source Discovery...' : 'Run Intelligent Discovery'}</span>
          </button>
        </div>
      </div>

      {/* Discovery Results */}
      {discoveryResult && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[11px] font-bold uppercase text-brand-600 bg-brand-50 px-2.5 py-0.5 rounded-full">
                Discovery Result
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                Discovered {discoveryResult.totalDiscovered} Candidates for "{discoveryResult.topicTitle}"
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {discoveryResult.courseCode} ({discoveryResult.universityName})
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleQueueAll}
                disabled={queueing}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{queueing ? 'Pushing to Queue...' : 'Queue All into Review Pipeline'}</span>
              </button>
            </div>
          </div>

          {queueSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{queueSuccess} Open Admin Review Queue to approve or adjust these items.</span>
            </div>
          )}

          {/* Candidate Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {discoveryResult.candidates.map((cand, idx) => (
              <div
                key={idx}
                className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="capitalize font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-100">
                      {cand.resource_type?.replace('_', ' ')}
                    </span>
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                      {Math.round(cand.relevance_score)}% Match
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                    {cand.title}
                  </h4>

                  <p className="text-xs text-slate-500 mt-2 line-clamp-3">
                    {cand.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate max-w-[150px] font-medium">{cand.source_name}</span>
                  <a
                    href={cand.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
