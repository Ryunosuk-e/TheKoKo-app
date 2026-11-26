import React, { useState } from 'react';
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
  Heart,
  MessageCircle,
  Bookmark,
  Send,
  Check,
  MoreVertical,
  ThumbsUp,
  User,
  GraduationCap
} from 'lucide-react';
import api from '../../services/api';

export default function ResourceViewerModal({ resource, onClose }) {
  if (!resource) return null;

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 80) + 120);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState([
    {
      id: 1,
      author: 'Alina Joes',
      avatar: 'AJ',
      role: 'Student (300L)',
      text: 'How does this balancing condition relate to the 2023 semester exam question on Red-Black rotations?',
      time: '2h ago',
      likes: 14
    },
    {
      id: 2,
      author: 'Dr. Adeyemi',
      avatar: 'DA',
      role: 'Course Lecturer (UNILAG)',
      isLecturer: true,
      text: 'Good question Alina! Look at slide 14. We will focus specifically on single and double rotations during Monday tutorial.',
      time: '1h ago',
      likes: 29
    },
    {
      id: 3,
      author: 'Femi Adebayo',
      avatar: 'FA',
      role: 'Student (300L)',
      text: 'Clear explanation on asymptotic notation! Recommended watching at 1.25x speed.',
      time: '35m ago',
      likes: 6
    }
  ]);

  // Extract YouTube embed URL if applicable
  const getEmbedUrl = () => {
    if (resource.metadata?.embedUrl) return resource.metadata.embedUrl;
    if (resource.resource_url?.includes('youtube.com/watch?v=')) {
      const videoId = resource.resource_url.split('watch?v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    if (resource.resource_url?.includes('youtu.be/')) {
      const videoId = resource.resource_url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
    return null;
  };

  const embedUrl = getEmbedUrl();
  const isPdf = resource.resource_url?.toLowerCase().endsWith('.pdf') || resource.metadata?.fileType?.includes('PDF');

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  const handleBookmarkToggle = async () => {
    try {
      await api.post(`/resources/${resource.id}/bookmark`, {
        notes: 'Bookmarked from Resource Player'
      });
      setBookmarked(true);
    } catch (err) {
      // Toggle locally for demo UI
      setBookmarked(!bookmarked);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(resource.resource_url || window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const commentObj = {
      id: Date.now(),
      author: 'You',
      avatar: 'ME',
      role: 'Student',
      text: newComment.trim(),
      time: 'Just now',
      likes: 0
    };
    setComments([commentObj, ...comments]);
    setNewComment('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="relative bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden text-white">
        
        {/* Top Floating App Bar */}
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/90 backdrop-blur-sm z-20">
          <div className="flex items-center gap-3">
            {resource.is_from_lecturer ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-purple-500/20 border border-purple-500/40 text-purple-300 rounded-full text-xs font-bold">
                <Award className="w-3.5 h-3.5 text-purple-400" />
                From Lecturer
              </span>
            ) : (
              <span className="flex items-center gap-1 px-3 py-1 bg-brand-500/20 border border-brand-500/40 text-brand-300 rounded-full text-xs font-semibold capitalize">
                {resource.resource_type?.replace('_', ' ')}
              </span>
            )}

            {resource.relevance_score && (
              <span className="flex items-center gap-1 text-xs text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-full font-medium border border-amber-500/20">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {Math.round(resource.relevance_score)}% Alignment
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resource.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
              title="Open source in new window"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body: Media Viewport + Action Rail & Comment Drawer */}
        <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row relative">
          
          {/* Main Media Section (Screen 8 of Template 1) */}
          <div className="flex-1 flex flex-col justify-between p-4 sm:p-6 bg-slate-950 relative">
            
            {/* Player View */}
            <div className="w-full relative rounded-2xl overflow-hidden bg-black flex items-center justify-center min-h-[300px] sm:min-h-[420px] shadow-2xl border border-slate-800/80">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={resource.title}
                  className="w-full h-full min-h-[340px] sm:min-h-[440px] border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : isPdf ? (
                <div className="p-8 text-center space-y-4 max-w-md">
                  <div className="w-16 h-16 rounded-2xl bg-blue-500/20 text-blue-400 mx-auto flex items-center justify-center border border-blue-500/30">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-lg">Curriculum PDF Lecture Material</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Academic lecture notes, problem sets, and syllabi materials aligned with Senate specifications.
                    </p>
                  </div>
                  <a
                    href={resource.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download / Open PDF Document</span>
                  </a>
                </div>
              ) : (
                <div className="p-8 text-center space-y-4 max-w-md">
                  <div className="w-16 h-16 rounded-2xl bg-brand-500/20 text-brand-400 mx-auto flex items-center justify-center border border-brand-500/30">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-100 text-lg">Academic Reference Material</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Published by <strong>{resource.source_name}</strong>. Access comprehensive tutorials and academic papers.
                    </p>
                  </div>
                  <a
                    href={resource.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all"
                  >
                    <span>Visit Source Website</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}

              {/* Right Floating Action Rail (Inspired by Template 1 Screen 8) */}
              <div className="absolute right-3 bottom-6 flex flex-col items-center gap-4 z-10 bg-slate-900/70 backdrop-blur-md p-2 rounded-2xl border border-white/10 shadow-xl">
                {/* Like Button */}
                <button
                  type="button"
                  onClick={handleLike}
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                  title="Like this resource"
                >
                  <div className={`p-2.5 rounded-full transition-all ${
                    liked ? 'bg-red-500 text-white scale-110 shadow-lg shadow-red-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}>
                    <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">{likeCount}</span>
                </button>

                {/* Bookmark Button */}
                <button
                  type="button"
                  onClick={handleBookmarkToggle}
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                  title="Save to bookmarks"
                >
                  <div className={`p-2.5 rounded-full transition-all ${
                    bookmarked ? 'bg-amber-500 text-white scale-110 shadow-lg shadow-amber-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}>
                    <Bookmark className={`w-5 h-5 ${bookmarked ? 'fill-current' : ''}`} />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">Save</span>
                </button>

                {/* Comments Toggle Button */}
                <button
                  type="button"
                  onClick={() => setShowComments(!showComments)}
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                  title="View student discussion"
                >
                  <div className={`p-2.5 rounded-full transition-all ${
                    showComments ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}>
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">{comments.length}</span>
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                  title="Share resource"
                >
                  <div className="p-2.5 rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all">
                    {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Share2 className="w-5 h-5" />}
                  </div>
                  <span className="text-[10px] font-bold text-slate-300">
                    {copied ? 'Copied!' : 'Share'}
                  </span>
                </button>
              </div>
            </div>

            {/* Creator & Resource Metadata (Template 1 Screen 8 style) */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center border border-white/20">
                  {resource.lecturer_name ? resource.lecturer_name.charAt(0) : 'K'}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-200">
                      {resource.lecturer_name ? `@${resource.lecturer_name}` : `@${resource.source_name}`}
                    </span>
                    {resource.is_from_lecturer && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                        VERIFIED FACULTY
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Source: {resource.source_name} • Alignment: {Math.round(resource.relevance_score || 95)}%
                  </span>
                </div>
              </div>

              <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                {resource.title}
              </h2>

              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {resource.description || 'Verified course resource matching Nigerian university syllabus topics.'}
              </p>
            </div>
          </div>

          {/* Slide-in Student Comments & Questions Drawer (Screen 9 of Template 1) */}
          <div className={`w-full lg:w-80 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-[340px] lg:h-auto ${
            showComments ? 'block' : 'hidden lg:flex'
          }`}>
            {/* Comments Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-brand-400" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                  Student Discussion ({comments.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowComments(false)}
                className="lg:hidden text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="space-y-1.5 text-xs bg-slate-800/40 p-3 rounded-2xl border border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${
                        c.isLecturer ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-200'
                      }`}>
                        {c.avatar}
                      </span>
                      <span className="font-bold text-slate-200">{c.author}</span>
                      {c.isLecturer && (
                        <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-bold">
                          Lecturer
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">{c.time}</span>
                  </div>

                  <p className="text-slate-300 text-xs leading-relaxed pl-8">
                    {c.text}
                  </p>

                  <div className="flex items-center gap-3 pl-8 pt-1 text-[10px] text-slate-400">
                    <button className="flex items-center gap-1 hover:text-brand-400 transition-colors">
                      <ThumbsUp className="w-3 h-3" />
                      <span>{c.likes}</span>
                    </button>
                    <button className="hover:text-slate-200 transition-colors">
                      Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment Input Bar */}
            <form onSubmit={handleAddComment} className="p-3 border-t border-slate-800 bg-slate-950/60">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Ask a question or comment..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500"
                />
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="p-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white disabled:opacity-40 transition-all"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
