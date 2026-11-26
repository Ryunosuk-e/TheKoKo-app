import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, BookOpen, Sparkles, Bookmark, User, Award, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function BottomNav() {
  const { user, isAuthenticated, isAdmin, isLecturer } = useAuth();
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/80 px-4 py-2 shadow-lg shadow-slate-900/10">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {/* Home / Discover */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
              isActive ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
            }`
          }
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Discover</span>
        </NavLink>

        {/* Courses */}
        <NavLink
          to="/courses"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
              isActive ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
            }`
          }
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Courses</span>
        </NavLink>

        {/* Center Quick Action (Discovery / Dashboard) */}
        <NavLink
          to={isAdmin ? "/admin/discovery" : isLecturer ? "/lecturer/dashboard" : "/dashboard"}
          className="relative -top-3 flex flex-col items-center group"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-brand-700 via-brand-600 to-brand-500 text-white flex items-center justify-center shadow-glow-blue group-hover:scale-105 transition-transform ring-4 ring-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-bold text-brand-600 mt-0.5 tracking-tight">
            {isAdmin ? 'Discover' : isLecturer ? 'Studio' : 'Study'}
          </span>
        </NavLink>

        {/* Bookmarks */}
        <NavLink
          to={isAuthenticated ? "/bookmarks" : "/login"}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
              isActive ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
            }`
          }
        >
          <Bookmark className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Saved</span>
        </NavLink>

        {/* Account / Profile */}
        <NavLink
          to={isAuthenticated ? "/profile" : "/login"}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
              isActive ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
            }`
          }
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">{isAuthenticated ? 'Account' : 'Login'}</span>
        </NavLink>
      </div>
    </nav>
  );
}
