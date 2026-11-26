import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  BookOpen, 
  Video, 
  FileText, 
  Code, 
  Award, 
  Sparkles, 
  ArrowLeft, 
  CheckCircle2, 
  Filter,
  GraduationCap,
  Layers,
  HelpCircle
} from 'lucide-react';
import api from '../services/api';
import ResourceCard from '../components/resource/ResourceCard';
import ResourceViewerModal from '../components/resource/ResourceViewerModal';
import SelfCheckQuiz from '../components/topic/SelfCheckQuiz';

export default function TopicDetail() {
  const { id } = useParams();
  const [topicData, setTopicData] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedResource, setSelectedResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopic() {
      try {
        setLoading(true);
        const res = await api.get(`/topics/${id}`);
        if (res.data.success) {
          setTopicData(res.data);
        }
      } catch (err) {
        console.error('Failed to load topic:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTopic();
  }, [id]);

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading topic resources...</div>;
  }

  if (!topicData || !topicData.topic) {
    return (
      <div className="py-12 text-center text-slate-600">
        <p>Topic not found.</p>
        <Link to="/courses" className="text-xs text-brand-600 font-bold mt-2 inline-block">
          &larr; Back to Courses
        </Link>
      </div>
    );
  }

  const { topic, resources, assessment } = topicData;

  // Filter resources based on active tab
  const filteredResources = (resources || []).filter(r => {
    if (activeTab === 'all') return true;
    if (activeTab === 'lecturer') return r.is_from_lecturer;
    if (activeTab === 'video') return r.resource_type === 'video';
    if (activeTab === 'document') return r.resource_type === 'document';
    if (activeTab === 'tutorial') return r.resource_type === 'tutorial';
    if (activeTab === 'academic_paper') return r.resource_type === 'academic_paper';
    return true;
  });

  const lecturerResourcesCount = (resources || []).filter(r => r.is_from_lecturer).length;

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/courses" className="hover:text-brand-600 transition-colors">Courses</Link>
        <span>/</span>
        <Link to={`/courses/${topic.course_id}`} className="hover:text-brand-600 transition-colors">
          {topic.course_code}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-bold line-clamp-1">{topic.topic_title}</span>
      </div>

      {/* Back button */}
      <div>
        <Link
          to={`/courses/${topic.course_id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {topic.course_code} Outline</span>
        </Link>
      </div>

      {/* Topic Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold">
            {topic.course_code} Topic
          </span>
          {topic.module_title && (
            <span className="text-xs font-semibold text-slate-500">
              Module: {topic.module_title}
            </span>
          )}
          <span className="text-xs text-slate-400">•</span>
          <span className="text-xs text-slate-600 font-medium">
            {topic.university_name}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {topic.topic_title}
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
          {topic.description}
        </p>

        {topic.learning_objectives && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Learning Objectives
            </span>
            <p className="text-xs text-slate-700 leading-relaxed">
              {topic.learning_objectives}
            </p>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Resources ({resources.length})
        </button>

        {lecturerResourcesCount > 0 && (
          <button
            onClick={() => setActiveTab('lecturer')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'lecturer'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-purple-700 bg-purple-50 hover:bg-purple-100'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>From Lecturer ({lecturerResourcesCount})</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('video')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'video'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Videos</span>
        </button>

        <button
          onClick={() => setActiveTab('document')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'document'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Documents</span>
        </button>

        <button
          onClick={() => setActiveTab('tutorial')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'tutorial'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>Guides</span>
        </button>

        <button
          onClick={() => setActiveTab('academic_paper')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'academic_paper'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Research Papers</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ml-auto ${
            activeTab === 'quiz'
              ? 'bg-brand-900 text-white shadow-sm'
              : 'text-brand-700 bg-brand-50 hover:bg-brand-100'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5 text-brand-500" />
          <span>Self-Check Readiness Quiz</span>
        </button>
      </div>

      {/* Content Rendering: Resources or Quiz */}
      {activeTab === 'quiz' ? (
        <SelfCheckQuiz topicId={id} topicTitle={topic.topic_title} />
      ) : (
        <div>
          {filteredResources.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No resources found in this category</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try switching back to 'All Resources' to explore the full library of materials for this topic.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((res) => (
                <ResourceCard
                  key={res.id}
                  resource={res}
                  onSelect={(r) => setSelectedResource(r)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Viewer */}
      {selectedResource && (
        <ResourceViewerModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
        />
      )}
    </div>
  );
}
