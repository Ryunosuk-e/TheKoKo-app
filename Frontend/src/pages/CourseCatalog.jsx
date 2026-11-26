import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, BookOpen, ArrowRight, Building2, Sparkles, Layers } from 'lucide-react';
import api from '../services/api';

export default function CourseCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialSearch = searchParams.get('search') || '';
  const initialUniv = searchParams.get('university_id') || '';

  const [search, setSearch] = useState(initialSearch);
  const [selectedUniv, setSelectedUniv] = useState(initialUniv);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');

  // Load universities
  useEffect(() => {
    async function fetchUniversities() {
      try {
        const res = await api.get('/universities');
        if (res.data.success) {
          setUniversities(res.data.universities || []);
        }
      } catch (err) {
        console.error('Failed to load universities:', err);
      }
    }
    fetchUniversities();
  }, []);

  // Load courses whenever filters change
  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedUniv) params.append('university_id', selectedUniv);
        if (selectedDept) params.append('department_id', selectedDept);
        if (selectedLevel) params.append('level', selectedLevel);
        if (selectedSemester) params.append('semester', selectedSemester);

        const res = await api.get(`/courses?${params.toString()}`);
        if (res.data.success) {
          setCourses(res.data.courses || []);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, [search, selectedUniv, selectedDept, selectedLevel, selectedSemester]);

  const handleClearFilters = () => {
    setSearch('');
    setSelectedUniv('');
    setSelectedDept('');
    setSelectedLevel('');
    setSelectedSemester('');
    setSearchParams({});
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">University Course Catalog</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Explore courses structured by university outlines, syllabus topics, and verified learning materials.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Search by course code, title, or keywords (e.g. CSC 301, Algorithms, Python)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 focus:bg-white border border-slate-200 focus:border-brand-500 rounded-2xl pl-12 pr-4 py-3 text-sm text-slate-900 focus:outline-none transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* University selector */}
          <select
            value={selectedUniv}
            onChange={(e) => setSelectedUniv(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Universities</option>
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.code})
              </option>
            ))}
          </select>

          {/* Academic Level */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Academic Levels</option>
            <option value="100">100 Level</option>
            <option value="200">200 Level</option>
            <option value="300">300 Level</option>
            <option value="400">400 Level</option>
            <option value="500">500 Level</option>
          </select>

          {/* Semester */}
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Semesters</option>
            <option value="1st Semester">1st Semester</option>
            <option value="2nd Semester">2nd Semester</option>
          </select>

          {/* Clear Filters */}
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Searching university curricula...</div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No matching courses found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search query or university filter to explore more academic courses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="group bg-white rounded-3xl p-6 border border-slate-200 hover:border-brand-500 hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-100">
                    {course.course_code}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {course.university_code} • {course.level}L
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors leading-snug mb-2">
                  {course.course_title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {course.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-600">
                  {course.topic_count || 0} Topics • {course.approved_resource_count || 0} Materials
                </span>
                <span className="text-brand-600 font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  View Syllabus <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
