import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, Trash2, BookOpen, ArrowRight } from 'lucide-react';
import api from '../services/api';
import ResourceViewerModal from '../components/resource/ResourceViewerModal';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [selectedResource, setSelectedResource] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resources/bookmarks');
      if (res.data.success) {
        setBookmarks(res.data.bookmarks || []);
      }
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemove = async (resourceId) => {
    try {
      await api.post(`/resources/${resourceId}/bookmark`);
      setBookmarks(prev => prev.filter(b => b.resource_id !== resourceId));
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Saved Learning Bookmarks</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Quickly review high-priority lecture monographs, papers, and videos saved for your exams.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading your bookmarks...</div>
      ) : bookmarks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No bookmarks saved yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse through your university course topics and bookmark materials for focused study sessions.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow"
          >
            <span>Browse Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((b) => (
            <div
              key={b.bookmark_id}
              className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-lg transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                    {b.course_code}
                  </span>
                  <span className="capitalize">{b.resource_type}</span>
                </div>

                <h3
                  onClick={() => setSelectedResource(b)}
                  className="text-base font-bold text-slate-900 hover:text-brand-600 cursor-pointer line-clamp-2 leading-snug"
                >
                  {b.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2">
                  {b.description}
                </p>

                {b.bookmark_notes && (
                  <p className="text-xs bg-amber-50 text-amber-800 p-2.5 rounded-xl border border-amber-100">
                    <strong>Note:</strong> {b.bookmark_notes}
                  </p>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedResource(b)}
                  className="font-bold text-brand-600 hover:underline flex items-center gap-1"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() => handleRemove(b.resource_id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedResource && (
        <ResourceViewerModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
        />
      )}
    </div>
  );
}
