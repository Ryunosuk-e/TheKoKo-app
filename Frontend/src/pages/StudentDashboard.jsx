import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Bookmark, 
  Sparkles, 
  Award, 
  ArrowRight, 
  GraduationCap, 
  Clock, 
  Building2,
  ExternalLink
} from 'lucide-react';
import api from '../services/api';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const params = user?.university_id ? `?university_id=${user.university_id}` : '';
        const [courseRes, bookmarkRes] = await Promise.all([
          api.get(`/courses${params}`),
          api.get('/resources/bookmarks')
        ]);

        if (courseRes.data.success) {
          setCourses(courseRes.data.courses || []);
        }
        if (bookmarkRes.data.success) {
          setBookmarks(bookmarkRes.data.bookmarks || []);
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [user]);

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-2xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-700/60 border border-brand-500/30 text-brand-200 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5" />
            <span>{user?.university_name || 'Nigerian University Portal'}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0]}! 🎓
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your academic courses and course outlines are synchronized. Explore topics independently or review lecturer recommendations for your upcoming assessments.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-brand-200">
            <span><strong>Department:</strong> {user?.department_name || 'Computer Science'}</span>
            <span>•</span>
            <span><strong>Level:</strong> {user?.level || '300'} Level</span>
            <span>•</span>
            <span><strong>Matric:</strong> {user?.matric_or_staff_no || '190805044'}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Courses + Bookmarks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Registered Courses */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Enrolled Courses & Outlines</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Curriculum outlines mapped to external resources & faculty notes
              </p>
            </div>
            <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Browse All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading your courses...</div>
          ) : courses.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
              <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500">No courses listed for your department yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courses.map((course) => (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="group bg-white p-6 rounded-3xl border border-slate-200 hover:border-brand-500 hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-100">
                        {course.course_code}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {course.semester}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug mb-2">
                      {course.course_title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{course.topic_count || 0} Topics • {course.approved_resource_count || 0} Materials</span>
                    <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform">
                      Open &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Recent Bookmarks */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Saved Bookmarks</h2>
            <Link to="/bookmarks" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            {bookmarks.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                <Bookmark className="w-6 h-6 text-slate-300 mx-auto" />
                <p>No saved bookmarks yet.</p>
                <p className="text-[11px] text-slate-400">Click the bookmark icon on any resource to save it for quick revision.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {bookmarks.slice(0, 4).map((b) => (
                  <div key={b.bookmark_id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span className="font-semibold text-brand-600">{b.course_code}</span>
                      <span>•</span>
                      <span className="truncate">{b.topic_title}</span>
                    </div>
                    <a
                      href={b.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-slate-800 hover:text-brand-600 line-clamp-2 leading-snug transition-colors"
                    >
                      {b.title}
                    </a>
                    {b.bookmark_notes && (
                      <p className="text-[11px] text-amber-700 bg-amber-50 p-1.5 rounded-lg border border-amber-100 mt-1">
                        Note: {b.bookmark_notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
