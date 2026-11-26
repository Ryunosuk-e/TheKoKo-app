import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Search, 
  CheckCircle2, 
  BookOpen, 
  Compass, 
  Award, 
  Building2, 
  ArrowRight, 
  ShieldCheck, 
  Video, 
  FileText, 
  SlidersHorizontal,
  Flame,
  Zap,
  GraduationCap
} from 'lucide-react';
import api from '../services/api';
import OnboardingModal from '../components/common/OnboardingModal';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [universities, setUniversities] = useState([]);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeChip, setActiveChip] = useState('ALL');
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

  const chips = [
    { id: 'ALL', label: 'All Curricula', icon: Zap },
    { id: 'CSC', label: 'Computer Science', icon: Sparkles },
    { id: 'LECTURER', label: 'From Lecturer', icon: Award },
    { id: 'VIDEO', label: 'Video Lectures', icon: Video },
    { id: 'PAPERS', label: 'Research Papers', icon: FileText },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section with Interactive Card */}
      <section className="relative text-center lg:text-left flex flex-col lg:flex-row items-center justify-between gap-10 pt-2 sm:pt-6">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold shadow-sm">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
            <span>Curated For Nigerian University Syllabi</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.15]">
            Get the Real <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-600">KoKo</span> of Your Academic Courses
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
            Stop wasting hours searching random videos. TheKoKo scouts vetted video lectures, official faculty monographs, and academic papers—structured topic-by-topic to your course outline.
          </p>

          {/* Search Bar matching Template Mobile/Desktop input */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder="Search course code or topic (e.g. CSC 301, AVL Trees, Recursion)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-slate-900 shadow-card-soft placeholder:text-slate-400 focus:outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 hover:from-brand-800 hover:to-brand-700 text-white font-bold text-sm shadow-glow-blue transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <span>Scout Topics</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Filter Chips (like Template Screen 7 Top search) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {chips.map((c) => {
              const Icon = c.icon;
              const isActive = activeChip === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveChip(c.id);
                    if (c.id === 'ALL') navigate('/courses');
                    else if (c.id === 'LECTURER') navigate('/courses?search=Lecturer');
                    else if (c.id === 'CSC') navigate('/courses?search=CSC');
                    else navigate(`/courses?type=${c.id.toLowerCase()}`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{c.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => setShowOnboarding(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200 shrink-0 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Personalize</span>
            </button>
          </div>
        </div>

        {/* Featured Visual Banner (inspired by Business MasterClass card in template 1) */}
        <div className="w-full max-w-md lg:max-w-lg bg-gradient-to-br from-brand-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>

          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-brand-600/60 flex items-center justify-center text-xs font-bold text-brand-200">
                1
              </span>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-brand-300">
                  Curriculum Discovery
                </span>
                <h3 className="text-base font-bold text-white leading-tight">CSC 301: Data Structures</h3>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-brand-600 text-white text-[11px] font-bold shadow">
              UNILAG
            </span>
          </div>

          <div className="space-y-3 mt-5">
            {/* "From Lecturer" highlighted card */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-purple-400/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">Monograph: Asymptotic Analysis</h4>
                  <p className="text-[11px] text-purple-200">Dr. Babatunde Adeyemi • Official</p>
                </div>
              </div>
              <span className="text-[10px] bg-purple-500 text-white font-bold px-2 py-0.5 rounded-full shrink-0">
                Lecturer Verified
              </span>
            </div>

            {/* Video Lecture */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">AVL Tree Rotations & Balance</h4>
                  <p className="text-[11px] text-slate-300">Abdul Bari • Video Lecture</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full shrink-0">
                98% Match
              </span>
            </div>

            {/* Research Paper */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">Bellman Equations in DP</h4>
                  <p className="text-[11px] text-slate-300">Stanford University • Academic Paper</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full shrink-0">
                95% Match
              </span>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-400">Senate Syllabus Aligned</span>
            <Link to="/courses/1" className="text-brand-300 hover:text-white font-bold flex items-center gap-1 transition-colors">
              Study CSC 301 <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Nigerian Universities Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Participating Universities</h2>
            <p className="text-xs text-slate-500">Syllabi and course codes tailored to each institution</p>
          </div>
          <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Browse All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {universities.map((u) => (
            <Link
              key={u.id}
              to={`/courses?university_id=${u.id}`}
              className="group bg-white p-4 rounded-3xl border border-slate-200/80 hover:border-brand-500 hover:shadow-glow-blue transition-all text-center flex flex-col items-center justify-between"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center group-hover:scale-105 transition-transform mb-2 shadow-sm">
                {u.code}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                  {u.name}
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">{u.location?.split(',')[0]}</p>
              </div>
              <span className="mt-2 text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                {u.course_count || 0} Courses
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courses Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Active Course Outlines</h2>
            <p className="text-xs text-slate-500">Jump directly into topics with verified learning materials</p>
          </div>
          <Link to="/courses" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
            View All <ArrowRight className="w-3 h-3" />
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
                <span className="font-medium text-slate-700">
                  {c.topic_count || 0} Topics • {c.approved_resource_count || 0} Materials
                </span>
                <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  View Syllabus <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Onboarding interest selector modal */}
      <OnboardingModal isOpen={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  );
}
