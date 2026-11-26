import React, { useState } from 'react';
import { 
  Video, 
  FileText, 
  Code, 
  BookOpen, 
  Bookmark, 
  ExternalLink, 
  Award, 
  Sparkles,
  CheckCircle2,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ResourceCard({ resource, onSelect, onBookmarkToggle }) {
  const { isAuthenticated } = useAuth();
  const [bookmarked, setBookmarked] = useState(resource.is_bookmarked || false);
  const [savingBookmark, setSavingBookmark] = useState(false);

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      alert('Please log in to bookmark resources.');
      return;
    }

    try {
      setSavingBookmark(true);
      const res = await api.post(`/resources/${resource.id}/bookmark`);
      if (res.data.success) {
        setBookmarked(res.data.bookmarked);
        if (onBookmarkToggle) onBookmarkToggle(resource.id, res.data.bookmarked);
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    } finally {
      setSavingBookmark(false);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'video':
        return <Video className="w-3.5 h-3.5 text-red-600" />;
      case 'document':
        return <FileText className="w-3.5 h-3.5 text-blue-600" />;
      case 'tutorial':
        return <Code className="w-3.5 h-3.5 text-emerald-600" />;
      case 'academic_paper':
        return <BookOpen className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  const getTypeBadgeStyle = (type) => {
    switch (type) {
      case 'video':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'document':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'tutorial':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'academic_paper':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div 
      onClick={() => onSelect && onSelect(resource)}
      className={`group relative bg-white rounded-2xl border transition-all duration-200 hover:shadow-lg cursor-pointer flex flex-col justify-between overflow-hidden ${
        resource.is_from_lecturer 
          ? 'border-purple-200 hover:border-purple-400 bg-gradient-to-b from-purple-50/20 to-white ring-1 ring-purple-100' 
          : 'border-slate-200 hover:border-brand-300'
      }`}
    >
      {/* Top Banner for Lecturer-contributed resources */}
      {resource.is_from_lecturer && (
        <div className="bg-purple-600 text-white px-3 py-1 flex items-center justify-between text-[11px] font-semibold tracking-wide">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            <span>From Lecturer • Official Faculty Resource</span>
          </div>
          <span className="text-[10px] bg-purple-700 px-1.5 py-0.5 rounded text-purple-100">Verified</span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* Meta badges row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border ${getTypeBadgeStyle(resource.resource_type)}`}>
            {getTypeIcon(resource.resource_type)}
            <span className="capitalize">{resource.resource_type?.replace('_', ' ')}</span>
          </span>

          <div className="flex items-center gap-2">
            {resource.relevance_score && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full" title="Relevance match to course syllabus">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>{Math.round(resource.relevance_score)}% Match</span>
              </span>
            )}

            <button
              onClick={handleBookmark}
              disabled={savingBookmark}
              className={`p-1.5 rounded-full transition-colors ${
                bookmarked 
                  ? 'bg-amber-100 text-amber-600' 
                  : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100'
              }`}
              title={bookmarked ? "Remove Bookmark" : "Save Bookmark"}
            >
              <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-amber-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 leading-snug mb-2">
          {resource.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4 flex-1">
          {resource.description}
        </p>

        {/* Source & Details */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="font-medium text-slate-700 truncate max-w-[200px]" title={resource.source_name}>
            {resource.source_name}
          </span>

          <span className="flex items-center gap-1 text-brand-600 font-semibold group-hover:translate-x-0.5 transition-transform">
            <span>Study</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
}
