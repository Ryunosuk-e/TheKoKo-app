import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Heart, ExternalLink, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Uni<span className="text-brand-400">Learn</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed max-w-sm text-slate-400">
              An intelligent academic research and learning resource discovery platform connecting Nigerian university course outlines with the vast body of educational knowledge across the internet.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>All external resources undergo academic administrator review and verification.</span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-200 mb-3">Supported Universities</h4>
            <ul className="space-y-2 text-xs">
              <li className="hover:text-white transition-colors">University of Lagos (UNILAG)</li>
              <li className="hover:text-white transition-colors">University of Ibadan (UI)</li>
              <li className="hover:text-white transition-colors">Obafemi Awolowo University (OAU)</li>
              <li className="hover:text-white transition-colors">Fed. Univ. of Tech. Akure (FUTA)</li>
              <li className="hover:text-white transition-colors">Covenant University (CU)</li>
              <li className="hover:text-white transition-colors">Ahmadu Bello University (ABU)</li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs uppercase font-bold tracking-wider text-slate-200 mb-3">Academic Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/courses" className="hover:text-white transition-colors">Course Catalog</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Student Sign In</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register as Student or Lecturer</Link></li>
              <li><Link to="/admin/dashboard" className="hover:text-white transition-colors">Review Queue & Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} UniLearn Academic Research Platform. Built for Nigerian Universities.</p>
          <div className="flex items-center gap-1">
            <span>Powered by Intelligent Educational Resource Discovery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
