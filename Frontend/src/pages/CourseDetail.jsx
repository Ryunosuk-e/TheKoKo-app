import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  BookOpen, 
  ChevronDown, 
  ChevronRight, 
  ExternalLink, 
  Sparkles, 
  Award, 
  FileText, 
  CheckCircle2, 
  Building2,
  Layers,
  ArrowRight,
  LayoutGrid,
  List,
  HelpCircle,
  Clock,
  Check
} from 'lucide-react';
import api from '../services/api';

export default function CourseDetail() {
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' (Template 1 Screen 6) or 'modules'
  const [expandedModules, setExpandedModules] = useState({});

  useEffect(() => {
    async function fetchCourse() {
      try {
        setLoading(true);
        const res = await api.get(`/courses/${id}`);
        if (res.data.success) {
          setCourseData(res.data);
          const exp = {};
          (res.data.modules || []).forEach(m => {
            exp[m.id] = true;
          });
          setExpandedModules(exp);
        }
      } catch (err) {
        console.error('Failed to load course details:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourse();
  }, [id]);

  const toggleModule = (modId) => {
    setExpandedModules(prev => ({
      ...prev,
      [modId]: !prev[modId]
    }));
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading course curriculum...</div>;
  }

  if (!courseData || !courseData.course) {
    return (
      <div className="py-12 text-center text-slate-600">
        <p>Course not found.</p>
        <Link to="/courses" className="text-xs text-brand-600 font-bold mt-2 inline-block">
          &larr; Back to Courses
        </Link>
      </div>
    );
  }

  const { course, outline, modules, unassignedTopics } = courseData;

  // Flatten all topics for the Visual Grid view (inspired by Template 1 Screen 6)
  const allTopics = [];
  (modules || []).forEach(m => {
    (m.topics || []).forEach(t => {
      allTopics.push({ ...t, moduleName: m.module_title });
    });
  });
  (unassignedTopics || []).forEach(t => {
    allTopics.push({ ...t, moduleName: 'General Syllabus' });
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/courses" className="hover:text-brand-600 transition-colors">Courses</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{course.university_code}</span>
        <span>/</span>
        <span className="text-slate-900 font-bold">{course.course_code}</span>
      </div>

      {/* Course Hero Banner (Vibrant design inspired by Template 1 & 2) */}
      <div className="bg-gradient-to-br from-brand-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/40 text-brand-300 text-xs font-bold tracking-wide">
              {course.course_code}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
              {course.credit_units} Credit Units • {course.semester}
            </span>
            <span className="flex items-center gap-1 px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-slate-200">
              <Building2 className="w-3.5 h-3.5 text-brand-400" />
              {course.university_name}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            {course.course_title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {course.description || 'Senate-approved course curriculum structured by weekly modules and verifiable academic resources.'}
          </p>

          {outline && (
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-brand-200 border-t border-white/10">
              <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Verified Senate Outline v{outline.version}
              </span>
              <span>•</span>
              <span>{allTopics.length} Topics Mapped</span>
              {outline.source_url && (
                <>
                  <span>•</span>
                  <a
                    href={outline.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white flex items-center gap-1"
                  >
                    <span>View Senate Outline Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Curriculum View Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Course Syllabus & Topic Explorer</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Explore topics in any order. Each topic contains faculty notes, video explanations, and readiness checks.
          </p>
        </div>

        {/* View Toggle: Grid vs Module Accordion */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'grid'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Topic Tiles</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('modules')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'modules'
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Modules</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* VIEW MODE 1: VISUAL TOPIC TILES GRID (Template 1 Screen 6) */}
      {/* ------------------------------------------------------------- */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-in fade-in">
          {allTopics.map((topic, idx) => (
            <Link
              key={topic.id}
              to={`/topics/${topic.id}`}
              className="group bg-white rounded-3xl border border-slate-200 hover:border-brand-500 hover:shadow-xl p-5 flex flex-col justify-between transition-all duration-200 relative overflow-hidden"
            >
              {/* Subtle top indicator */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-brand-50 group-hover:bg-brand-600 text-brand-600 group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md">
                    #{idx + 1}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug">
                    {topic.topic_title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                    {topic.description || topic.moduleName}
                  </p>
                </div>
              </div>

              {/* Bottom Meta */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                {topic.lecturer_resource_count > 0 ? (
                  <span className="text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    Faculty Note
                  </span>
                ) : (
                  <span className="text-slate-400">
                    {topic.approved_resource_count || 0} Materials
                  </span>
                )}

                <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  <span>Open</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* VIEW MODE 2: MODULES ACCORDION LIST */}
      {/* ------------------------------------------------------------- */}
      {viewMode === 'modules' && (
        <div className="space-y-4 animate-in fade-in">
          {modules.map((mod, modIdx) => (
            <div
              key={mod.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm transition-all"
            >
              {/* Module Header Bar */}
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="w-full px-6 py-4 bg-slate-50/80 hover:bg-slate-100/80 flex items-center justify-between transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-2xl bg-brand-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                    {modIdx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{mod.module_title}</h3>
                    {mod.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{mod.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">
                    {mod.topics?.length || 0} Topics
                  </span>
                  {expandedModules[mod.id] ? (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Topics List under this Module */}
              {expandedModules[mod.id] && (
                <div className="divide-y divide-slate-100 p-2">
                  {mod.topics && mod.topics.length > 0 ? (
                    mod.topics.map((topic, tIdx) => (
                      <Link
                        key={topic.id}
                        to={`/topics/${topic.id}`}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xs font-bold text-slate-400 mt-0.5">
                            {modIdx + 1}.{tIdx + 1}
                          </span>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 group-hover:text-brand-600 transition-colors">
                              {topic.topic_title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                              {topic.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                          {topic.lecturer_resource_count > 0 && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                              <Award className="w-3 h-3" />
                              {topic.lecturer_resource_count} Lecturer Note{topic.lecturer_resource_count > 1 ? 's' : ''}
                            </span>
                          )}

                          <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full group-hover:bg-brand-600 group-hover:text-white transition-colors flex items-center gap-1">
                            <span>{topic.approved_resource_count || 0} Resources</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No topics assigned to this module yet.
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
