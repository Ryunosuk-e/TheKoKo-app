import React from 'react';
import { 
  X, 
  ExternalLink, 
  Download, 
  Share2, 
  Award, 
  Sparkles, 
  FileText, 
  Video, 
  BookOpen, 
  CheckCircle,
  Building2
} from 'lucide-react';

export default function ResourceViewerModal({ resource, onClose }) {
  if (!resource) return null;

  // Extract YouTube embed URL if applicable
  const getEmbedUrl = () => {
    if (resource.metadata?.embedUrl) return resource.metadata.embedUrl;
    if (resource.resource_url.includes('youtube.com/watch?v=')) {
      const videoId = resource.resource_url.split('watch?v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (resource.resource_url.includes('youtu.be/')) {
      const videoId = resource.resource_url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return null;
  };

  const embedUrl = getEmbedUrl();
  const isPdf = resource.resource_url?.toLowerCase().endsWith('.pdf') || resource.metadata?.fileType?.includes('PDF');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            {resource.is_from_lecturer ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-bold">
                <Award className="w-3.5 h-3.5" />
                From Lecturer
              </span>
            ) : (
              <span className="flex items-center gap-1 px-2.5 py-1 bg-brand-100 text-brand-800 rounded-full text-xs font-semibold capitalize">
                {resource.resource_type?.replace('_', ' ')}
              </span>
            )}

            {resource.relevance_score && (
              <span className="flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-medium">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                {Math.round(resource.relevance_score)}% Course Alignment
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resource.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-500 hover:text-brand-600 hover:bg-slate-200 rounded-full transition-colors"
              title="Open in new window"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {/* Main Title */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
              {resource.title}
            </h2>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Source: {resource.source_name}</span>
              {resource.lecturer_name && (
                <span className="flex items-center gap-1 text-purple-700 font-medium">
                  <Award className="w-3.5 h-3.5" />
                  Uploaded by {resource.lecturer_name}
                </span>
              )}
            </div>
          </div>

          {/* Media Player or Embed View */}
          {embedUrl ? (
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner">
              <iframe
                src={embedUrl}
                title={resource.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : isPdf ? (
            <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 mx-auto flex items-center justify-center">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800">Academic PDF Document Available</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  This document contains lecture notes, diagrams, or problem sets. You can open it in a reader or download it to your device.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <a
                  href={resource.resource_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Full PDF Document
                </a>
              </div>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50 flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-800">Educational Web Resource</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Published by {resource.source_name}. Access the interactive tutorial and exercises directly.
                </p>
              </div>
              <a
                href={resource.resource_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold flex items-center gap-2"
              >
                <span>Visit Source Platform</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400">Resource Overview</h4>
            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-100">
              {resource.description}
            </p>
          </div>

          {/* Lecturer Note if Present */}
          {resource.is_from_lecturer && (
            <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-start gap-3">
              <Award className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-purple-900">Faculty Recommendation Notice</p>
                <p className="text-purple-700 mt-0.5">
                  This material was prepared and submitted by university faculty specifically aligned with the curriculum for upcoming tests and examinations.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            UniLearn Academic Resource Registry
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
