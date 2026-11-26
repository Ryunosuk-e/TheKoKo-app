import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  Compass, 
  Award, 
  Building2, 
  ArrowRight,
  ShieldCheck,
  Video,
  FileText,
  Users
} from 'lucide-react';
import api from '../services/api';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [universities, setUniversities] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [stats, setStats] = useState({ universities: 6, courses: 6, resources: 10 });
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        const [univRes, coursesRes] = await Promise.all([
          api.get('/universities'),
          api.get('/courses?limit=6')
        ]);
        if (univRes.data.success) {
          setUniversities(univRes.data.universities || []);
        }
        if (coursesRes.data.success) {
          setFeaturedCourses(coursesRes.data.courses || []);
        }
      } catch (err) {
        console.error('Failed to load home data:', err);
      }
    }
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/courses');
    }
  };

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative pt-6 pb-12 text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Built for Nigerian University Curricula</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            Discover Academic Resources Mapped to Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 to-brand-500">Course Outline</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
            UniLearn discovers, reviews, and organizes educational videos, lecture monographs, and academic papers from across the internet—structured directly by your university's courses and topics.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Search course code or topic (e.g. CSC 301, AVL Trees)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick value badges */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Admin Verified
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-purple-600" />
              "From Lecturer" Materials
            </span>
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-brand-600" />
              Non-Sequential Freedom
            </span>
          </div>
        </div>

        {/* Hero Visual Card */}
        <div className="w-full max-w-md lg:max-w-lg bg-gradient-to-br from-brand-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center justify-between pb-6 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300">
                Live Curriculum Discovery
              </span>
              <h3 className="text-xl font-bold mt-1">CSC 301: Data Structures</h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-brand-800/80 text-brand-200 text-xs font-semibold">
              UNILAG
            </span>
          </div>

          <div className="space-y-3 mt-6">
            <div className="bg-slate-800/80 backdrop-blur rounded-2xl p-4 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600/30 text-purple-300 flex items-center justify-center">
                  <Award className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Monograph: Asymptotic Analysis</h4>
                  <p className="text-[11px] text-purple-300">Dr. Babatunde Adeyemi • Verified</p>
                </div>
              </div>
              <span className="text-[10px] bg-purple-500/20 text-purple-200 border border-purple-500/30 px-2 py-0.5 rounded-full font-bold">
                From Lecturer
              </span>
            </div>

            <div className="bg-slate-800/80 backdrop-blur rounded-2xl p-4 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-600/30 text-red-300 flex items-center justify-center">
                  <Video className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">AVL Tree Rotations & Balance</h4>
                  <p className="text-[11px] text-slate-400">Abdul Bari • Video Lecture</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                98% Match
              </span>
            </div>

            <div className="bg-slate-800/80 backdrop-blur rounded-2xl p-4 border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600/30 text-blue-300 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Dynamic Programming Bellman Eq.</h4>
                  <p className="text-[11px] text-slate-400">Stanford Computer Science • Paper</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                95% Match
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Course Outline Synced</span>
            <Link to="/courses" className="text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1">
              Browse All Courses <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Nigerian Universities Supported */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Supported Universities</h2>
            <p className="text-xs text-slate-500 mt-1">
              Course outlines and academic structures configured from official university websites.
            </p>
          </div>
          <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Browse All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {universities.map((u) => (
            <Link
              key={u.id}
              to={`/courses?university_id=${u.id}`}
              className="group bg-white p-5 rounded-2xl border border-slate-200 hover:border-brand-500 hover:shadow-md transition-all text-center flex flex-col items-center justify-between"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 font-black text-sm flex items-center justify-center group-hover:scale-110 transition-transform mb-3 shadow-inner">
                {u.code}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                  {u.name}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">{u.location?.split(',')[0]}</p>
              </div>
              <span className="mt-3 text-[10px] font-semibold text-brand-600 bg-brand-50 group-hover:bg-brand-600 group-hover:text-white px-2 py-0.5 rounded-full transition-colors">
                {u.course_count || 0} Courses
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How UniLearn Works */}
      <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 space-y-10 shadow-sm">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-3 py-1 rounded-full">
            How It Works
          </span>
          <h2 className="text-3xl font-bold text-slate-900">Connecting Course Outlines to Global Knowledge</h2>
          <p className="text-sm text-slate-500">
            Unlike standard learning management systems that only host lecturer slides, UniLearn discovers existing educational materials from across the internet and organizes them according to approved university course topics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">
              1
            </div>
            <h3 className="font-bold text-slate-900 text-base">Course Outline Ingestion</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Administrators upload official course outlines and academic topics approved by each Nigerian university Senate.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">
              2
            </div>
            <h3 className="font-bold text-slate-900 text-base">Intelligent Discovery</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Our automated discovery engine prepares targeted academic queries and searches video archives, open papers, and tutorials.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">
              3
            </div>
            <h3 className="font-bold text-slate-900 text-base">Administrator Review</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Every discovered external resource and lecturer submission is vetted by administrators before publication to students.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white font-bold flex items-center justify-center">
              4
            </div>
            <h3 className="font-bold text-slate-900 text-base">Self-Directed Learning</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Students freely explore any topic or module without artificial gates, bookmark materials, and self-check exam readiness.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Featured University Courses</h2>
            <p className="text-xs text-slate-500 mt-1">
              Explore university syllabi, learning modules, and approved educational resources.
            </p>
          </div>
          <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            View All Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCourses.map((c) => (
            <Link
              key={c.id}
              to={`/courses/${c.id}`}
              className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-brand-500 hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-100">
                    {c.course_code}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {c.university_code} • {c.level}L
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug mb-2">
                  {c.course_title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {c.description}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{c.topic_count || 0} Topics • {c.approved_resource_count || 0} Resources</span>
                <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  View Syllabus <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
