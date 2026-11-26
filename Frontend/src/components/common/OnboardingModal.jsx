import React, { useState } from 'react';
import { 
  X, 
  ArrowRight, 
  Check, 
  Sparkles, 
  GraduationCap, 
  Cpu, 
  Binary, 
  Atom, 
  TrendingUp, 
  Stethoscope, 
  Scale, 
  BookOpen, 
  Layers,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const faculties = [
  { id: 'csc', name: 'Computer Science', icon: Binary, color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { id: 'math', name: 'Mathematics & Stats', icon: Cpu, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { id: 'eng', name: 'Engineering', icon: Atom, color: 'bg-purple-50 text-purple-600 border-purple-200' },
  { id: 'eco', name: 'Economics & Finance', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { id: 'med', name: 'Medicine & Health', icon: Stethoscope, color: 'bg-rose-50 text-rose-600 border-rose-200' },
  { id: 'law', name: 'Law & Jurisprudence', icon: Scale, color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { id: 'phys', name: 'Physical Sciences', icon: Atom, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
  { id: 'arts', name: 'Arts & Humanities', icon: BookOpen, color: 'bg-orange-50 text-orange-600 border-orange-200' },
];

const levels = ['100', '200', '300', '400', '500'];

export default function OnboardingModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [selectedFaculty, setSelectedFaculty] = useState('csc');
  const [selectedLevel, setSelectedLevel] = useState('300');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleFinish = () => {
    onClose();
    navigate(`/courses?level=${selectedLevel}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 overflow-hidden">
        
        {/* Step progress bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-xs">
              {step}/2
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {step === 1 ? 'Personalize Your Interests' : 'Select Academic Level'}
              </h3>
              <p className="text-[11px] text-slate-400">Curating resources for your curriculum</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Choose interests/faculty */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">Choose your Faculty</h2>
              <p className="text-xs text-slate-500">Pick your academic discipline to scout relevant course outlines</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {faculties.map((f) => {
                const Icon = f.icon;
                const isSelected = selectedFaculty === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFaculty(f.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center group ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-transform group-hover:scale-110 ${f.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800 leading-tight">
                      {f.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full mt-4 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-glow-blue transition-all flex items-center justify-center gap-2"
            >
              <span>Continue to Level</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Choose Level */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900">Select Academic Level</h2>
              <p className="text-xs text-slate-500">Filter modules to match your current semester requirements</p>
            </div>

            <div className="space-y-2 pt-2">
              {levels.map((lvl) => {
                const isSelected = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left ${
                      isSelected
                        ? 'border-brand-600 bg-brand-50 text-brand-900 font-bold ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {lvl.slice(0, 1)}
                      </div>
                      <span className="text-sm">{lvl} Level Undergraduate</span>
                    </div>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-glow-blue transition-all flex items-center justify-center gap-2"
              >
                <span>Discover Verified Materials</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
