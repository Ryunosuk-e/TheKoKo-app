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
  ArrowRight
} from 'lucide-react';
import api from '../services/api';

export default function CourseDetail() {
  const { id } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});

  useEffect(() => {
    async function fetchCourse() {
      try {
        setLoading(true);
        const res = await api.get(`/courses/${id}`);
        if (res.data.success) {
          setCourseData(res.data);
          // Expand all modules by default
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

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/courses" className="hover:text-brand-600 transition-colors">Courses</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{course.university_code}</span>
        <span>/</span>
        <span className="text-slate-900 font-bold">{course.course_code}</span>
      </div>

      {/* Course Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold">
              {course.course_code}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {course.credit_units} Credit Units • {course.semester}
            </span>
          </div>

          <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-700">
            <Building2 className="w-3.5 h-3.5 text-brand-600" />
            {course.university_name} ({course.university_code})
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {course.course_title}
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {course.description}
        </p>

        {/* Outline source badge */}
        {outline && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Official Outline Version: <strong>{outline.version}</strong></span>
            </div>
            {outline.source_url && (
              <a
                href={outline.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-600 hover:underline flex items-center gap-1"
              >
                <span>Official Senate Source Outline</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Course Outline & Modules Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Syllabus Outline & Learning Modules</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any topic below to access verified videos, lecture monographs, and academic papers. No sequential locking.
            </p>
          </div>
        </div>

        {/* Modules Accordion */}
        <div className="space-y-4">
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
                  <span className="w-7 h-7 rounded-xl bg-brand-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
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

          {/* Unassigned topics if any */}
          {unassignedTopics && unassignedTopics.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Additional Course Topics</h3>
              <div className="divide-y divide-slate-100">
                {unassignedTopics.map((topic) => (
                  <Link
                    key={topic.id}
                    to={`/topics/${topic.id}`}
                    className="flex items-center justify-between py-3 hover:text-brand-600 transition-colors"
                  >
                    <span className="text-sm font-medium">{topic.topic_title}</span>
                    <span className="text-xs text-brand-600 font-bold flex items-center gap-1">
                      {topic.approved_resource_count || 0} Resources &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
