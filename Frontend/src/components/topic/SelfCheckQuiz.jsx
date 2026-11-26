import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight, 
  ArrowLeft,
  RotateCcw, 
  Award, 
  Clock, 
  AlertCircle,
  FileText,
  X,
  Check,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import api from '../../services/api';

export default function SelfCheckQuiz({ topicId, topicTitle }) {
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSolutions, setShowSolutions] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  useEffect(() => {
    async function fetchQuiz() {
      try {
        setLoading(true);
        const res = await api.get(`/assessments/topic/${topicId}`);
        if (res.data.success && res.data.assessment) {
          setAssessment(res.data.assessment);
          setQuestions(res.data.questions || []);
        } else {
          setAssessment(null);
          setQuestions([]);
        }
      } catch (err) {
        console.error('Failed to load assessment:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchQuiz();
  }, [topicId]);

  // Countdown timer when test is active
  useEffect(() => {
    if (submitted || !assessment || questions.length === 0) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [submitted, assessment, questions.length]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
    setShowConfirmModal(false);
    try {
      const res = await api.post(`/assessments/${assessment.id}/submit`, {
        answers: selectedAnswers
      });
      if (res.data.success) {
        setResult(res.data);
        setSubmitted(true);
      }
    } catch (err) {
      console.error('Quiz submission error:', err);
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setResult(null);
    setCurrentQuestionIndex(0);
    setShowSolutions(false);
    setTimeLeft(600);
  };

  if (loading) {
    return <div className="py-8 text-center text-xs text-slate-400">Loading topic assessment...</div>;
  }

  if (!assessment || questions.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 text-center">
        <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <h4 className="text-sm font-semibold text-slate-700">Self-Check Assessment Foundation</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Assessment questions for this topic are being compiled by university faculty. Check back soon for self-testing questions.
        </p>
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);

  // -------------------------------------------------------------
  // VIEW: CIRCULAR TEST REPORT SCREEN (Learnzilla Screen 16)
  // -------------------------------------------------------------
  if (submitted && result) {
    const totalQ = questions.length;
    const correctCount = result.feedback?.filter(f => f.isCorrect).length || 0;
    const incorrectCount = totalQ - correctCount;
    const percentage = result.percentage || Math.round((correctCount / totalQ) * 100);

    // SVG donut circumference calculation
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl max-w-xl mx-auto space-y-6 animate-in fade-in">
        
        {/* Report Header */}
        <div className="text-center space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
            Self-Check Assessment Completed
          </span>
          <h3 className="text-xl font-black text-slate-900 mt-2">
            Test Performance Report
          </h3>
          <p className="text-xs text-slate-500">
            {topicTitle || assessment.title}
          </p>
        </div>

        {/* Circular Donut Score Chart (Learnzilla Screen 16) */}
        <div className="flex flex-col items-center justify-center py-4">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              {/* Background circle */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                className="stroke-slate-100"
                strokeWidth="12"
                fill="transparent"
              />
              {/* Progress colored circle */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                className={percentage >= 70 ? 'stroke-brand-600' : percentage >= 50 ? 'stroke-amber-500' : 'stroke-red-500'}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>

            {/* Inner Score Text */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {percentage}%
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Score
              </span>
            </div>
          </div>

          <div className="mt-3">
            <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
              percentage >= 70
                ? 'bg-emerald-100 text-emerald-800'
                : percentage >= 50
                ? 'bg-amber-100 text-amber-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {result.readinessLevel || (percentage >= 70 ? 'Ready for Exam 🎓' : 'Revision Recommended 📖')}
            </span>
          </div>
        </div>

        {/* Statistical Breakdown Grid (Learnzilla Screen 16 Table) */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 divide-y divide-slate-200/60 text-xs">
          <div className="flex items-center justify-between py-2 font-medium">
            <span className="text-slate-500">Total questions</span>
            <span className="font-bold text-slate-800">{totalQ}</span>
          </div>
          <div className="flex items-center justify-between py-2 font-medium">
            <span className="text-slate-500">Answered</span>
            <span className="font-bold text-slate-800">{answeredCount}</span>
          </div>
          <div className="flex items-center justify-between py-2 font-medium">
            <span className="text-slate-500">Correct answers</span>
            <span className="font-bold text-emerald-600">{correctCount}</span>
          </div>
          <div className="flex items-center justify-between py-2 font-medium">
            <span className="text-slate-500">Incorrect answers</span>
            <span className="font-bold text-red-600">{incorrectCount}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={() => setShowSolutions(!showSolutions)}
            className="w-full py-3 px-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>{showSolutions ? 'Hide Solutions' : 'See the Solutions'}</span>
            {showSolutions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="w-full py-2.5 px-4 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Self-Check Exam</span>
          </button>
        </div>

        {/* Detailed Solutions Accordion */}
        {showSolutions && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Step-by-Step Question Explanations
            </h4>

            {questions.map((q, idx) => {
              const fb = result.feedback?.find(f => f.questionId === q.id);
              const isCorrect = fb?.isCorrect;

              return (
                <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5 ${
                      isCorrect ? 'bg-emerald-600' : 'bg-red-500'
                    }`}>
                      {idx + 1}
                    </span>
                    <p className="font-bold text-slate-900 leading-snug">
                      {q.question_text}
                    </p>
                  </div>

                  <div className="pl-7 space-y-1 text-slate-600">
                    <p className="text-emerald-700 font-semibold">
                      ✓ Correct: {q.options[fb?.correctOptionIndex]}
                    </p>
                    {fb?.explanation && (
                      <p className="text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200/60 mt-1">
                        💡 {fb.explanation}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: STEP-BY-STEP QUIZ QUESTION (Template 1 Screen 12 & Learnzilla 13/14)
  // -------------------------------------------------------------
  const optionLetters = ['Option: A', 'Option: B', 'Option: C', 'Option: D'];

  return (
    <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
      
      {/* Top Header: Title + Question Counter + Timer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
            Self-Check Readiness
          </span>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
            {topicTitle || assessment.title}
          </h3>
        </div>

        {/* Question Counter + Timer Pill */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            Question {currentQuestionIndex + 1}/{questions.length}
          </span>
          <span className="flex items-center gap-1 text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className="bg-brand-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question Card (Template 1 Screen 12) */}
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60">
          <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
            {currentQ.question_text}
          </p>
        </div>

        {/* Options List with Option: A, Option: B styling */}
        <div className="space-y-2.5">
          {currentQ.options.map((opt, optIndex) => {
            const isSelected = selectedAnswers[currentQ.id] === optIndex;
            return (
              <button
                key={optIndex}
                type="button"
                onClick={() => handleSelect(currentQ.id, optIndex)}
                className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/70 text-brand-900 font-bold shadow-sm ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                    isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {optionLetters[optIndex] || `Option ${optIndex + 1}`}
                  </span>
                  <span className="text-xs sm:text-sm">{opt}</span>
                </div>

                <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                  isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                }`}>
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          disabled={currentQuestionIndex === 0}
          onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2">
          {currentQuestionIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-sm transition-all"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              disabled={answeredCount === 0}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 disabled:opacity-40 transition-all"
            >
              <span>Submit Exam</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal (Learnzilla Screen 15) */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center space-y-4 border border-slate-200">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center border border-brand-100 shadow-sm">
              <FileText className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="text-lg font-black text-slate-900">Submit Exam?</h4>
              <p className="text-xs text-slate-500">
                Hey, are you sure you want to submit your readiness assessment answers now?
              </p>
              <div className="pt-2 text-[11px] font-semibold text-slate-400">
                Answered: {answeredCount} of {questions.length} questions
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-all"
              >
                Review
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
