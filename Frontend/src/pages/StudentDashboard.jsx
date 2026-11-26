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
  ExternalLink,
  Search,
  CheckCircle2,
  HelpCircle,
  TrendingUp,
  FileText,
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import api from '../services/api';
import ResourceViewerModal from '../components/resource/ResourceViewerModal';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [activeViewerResource, setActiveViewerResource] = useState(null);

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

  // Categories inspired by Screen 7 in Template 1
  const categoryFilters = [
    { id: 'ALL', label: 'ALL COURSES' },
    { id: '100', label: '100 LEVEL' },
    { id: '200', label: '200 LEVEL' },
    { id: '300', label: '300 LEVEL' },
    { id: '400', label: '400 LEVEL' },
    { id: 'LECTURER', label: 'LECTURER NOTES' }
  ];

  const filteredCourses = courses.filter(c => {
    // Search query match
    const matchesSearch = 
      c.course_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.course_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    // Filter chip match
    if (selectedFilter === 'ALL') return true;
    if (selectedFilter === '100') return c.level === 100 || c.course_code.includes('1');
    if (selectedFilter === '200') return c.level === 200 || c.course_code.includes('2');
    if (selectedFilter === '300') return c.level === 300 || c.course_code.includes('3');
    if (selectedFilter === '400') return c.level === 400 || c.course_code.includes('4');
    if (selectedFilter === 'LECTURER') return (c.approved_resource_count || 0) > 0;
    return true;
  });

  return (
    <div className="space-y-8 pb-16">
      {/* Top Greeting Header (Template 1 Screen 7 style) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Hi {user?.full_name?.split(' ')[0] || 'Scholar'} 👋
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-100 text-brand-800 border border-brand-200 uppercase tracking-wider">
              {user?.level ? `${user.level}L` : 'Student'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <span>Enrolled in</span>
            <strong className="text-slate-800">{user?.department_name || 'Computer Science'}</strong>
            <span>•</span>
            <span className="text-brand-600 font-semibold">{user?.university_name || 'Nigerian University'}</span>
          </p>
        </div>

        {/* Quick Search Bar */}
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search here..."
            className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 shadow-sm"
          />
        </div>
      </div>

      {/* Featured Masterclass / Exam Prep Banner (Template 1 Screen 7 & Template 2 Screen 9) */}
      <div className="relative rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white p-6 sm:p-8 shadow-xl overflow-hidden">
        {/* Background glow and subtle mesh */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-40 h-40 bg-brand-400/20 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold tracking-wider uppercase text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Semester Exam Masterclass</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-snug">
            Get the real koko of your courses before tests & exams
          </h2>

          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Senate-approved outlines broken down into digestible topics with video explanations, verified lecturer slides, and self-readiness assessments.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/courses"
              className="px-5 py-2.5 rounded-xl bg-white text-brand-900 font-bold text-xs hover:bg-blue-50 shadow-md transition-all flex items-center gap-1.5"
            >
              <span>Explore Outlines</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              to="/bookmarks"
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold text-xs transition-all"
            >
              Saved Materials ({bookmarks.length})
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Readiness Test Card (Learnzilla style "Test Exam" card) */}
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-brand-50 border border-purple-200/70 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-500/20">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
              Readiness Check
            </span>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
              Test Exam — Let's check your preparation
            </h3>
            <p className="text-xs text-slate-500">
              Interactive 3-minute self-check quizzes mapped directly to your course syllabus.
            </p>
          </div>
        </div>

        <Link
          to="/courses"
          className="shrink-0 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-all"
        >
          Take a Quiz
        </Link>
      </div>

      {/* Top Search Filter Chips (Template 1 Screen 7) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black uppercase tracking-wider text-slate-500">
            Top Search Categories
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'Course' : 'Courses'}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categoryFilters.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold shrink-0 transition-all ${
                selectedFilter === f.id
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-500/25 scale-[1.02]'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Enrolled Courses & Bookmarks Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Course Cards Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Featured Courses & Outlines</h2>
            <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
              See All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading your courses...</div>
          ) : filteredCourses.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No courses match your filter</h4>
              <p className="text-xs text-slate-400">Try choosing another level or search keyword.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="group bg-white rounded-3xl border border-slate-200/90 hover:border-brand-500 hover:shadow-xl hover:-translate-y-0.5 transition-all p-5 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Top Row: Course Code + Credit Units */}
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-brand-50 text-brand-700 border border-brand-200/60">
                        {course.course_code}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {course.credit_units} Units • {course.semester}
                      </span>
                    </div>

                    {/* Course Title */}
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug">
                      {course.course_title}
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {course.description || 'Comprehensive curriculum covering all Senate-approved topics.'}
                    </p>

                    {/* Meta stats bar */}
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                        <FolderOpen className="w-3 h-3 text-brand-600" />
                        {course.topic_count || 0} Topics
                      </span>
                      <span className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                        <FileText className="w-3 h-3 text-purple-600" />
                        {course.approved_resource_count || 0} Materials
                      </span>
                    </div>
                  </div>

                  {/* Bottom Action CTA */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      ✓ Outline Synced
                    </span>
                    <Link
                      to={`/courses/${course.id}`}
                      className="text-xs font-bold text-brand-600 group-hover:text-brand-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Saved Bookmarks & Study Stats */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Saved Study Bookmarks</h2>
            <Link to="/bookmarks" className="text-xs font-bold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 p-5 space-y-4 shadow-sm">
            {bookmarks.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 space-y-2">
                <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600">No bookmarks saved yet</p>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  Click the bookmark icon on any paper, video, or lecture note to study later.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {bookmarks.slice(0, 4).map((b) => (
                  <div key={b.bookmark_id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                        {b.course_code}
                      </span>
                      <span className="truncate max-w-[150px]">{b.topic_title}</span>
                    </div>

                    <button
                      onClick={() => setActiveViewerResource(b)}
                      className="text-left text-xs font-bold text-slate-800 hover:text-brand-600 line-clamp-2 leading-snug transition-colors"
                    >
                      {b.title}
                    </button>

                    {b.bookmark_notes && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200/60 mt-1">
                        📝 {b.bookmark_notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Academic Community Card */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-400">
              <Award className="w-4 h-4" />
              <span>FACULTY LECTURER BADGE</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Materials marked with <strong className="text-purple-300">"From Lecturer"</strong> have been directly uploaded or validated by your university's academic staff.
            </p>
            <div className="pt-1">
              <span className="text-[11px] text-slate-400">Verified by Senate Outline mapping</span>
            </div>
          </div>
        </div>
      </div>

      {/* Resource Viewer Modal */}
      {activeViewerResource && (
        <ResourceViewerModal
          resource={activeViewerResource}
          onClose={() => setActiveViewerResource(null)}
        />
      )}
    </div>
  );
}
