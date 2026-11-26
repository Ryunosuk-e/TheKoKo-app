import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, RotateCcw, Award } from 'lucide-react';
import api from '../../services/api';

export default function SelfCheckQuiz({ topicId }) {
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const handleSelect = (questionId, optionIndex) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleSubmit = async () => {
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
  };

  if (loading) {
    return <div className="py-6 text-center text-xs text-slate-400">Loading topic assessment...</div>;
  }

  if (!assessment || questions.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center">
        <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
        <h4 className="text-sm font-semibold text-slate-700">Self-Check Assessment Foundation</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Assessment questions for this topic are being compiled by university faculty. Check back soon for self-testing questions.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">
            Self-Check Knowledge Check
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-2">{assessment.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{assessment.description}</p>
        </div>

        {submitted && result && (
          <div className="text-right">
            <span className="text-2xl font-black text-brand-600">{result.percentage}%</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {result.readinessLevel}
            </span>
          </div>
        )}
      </div>

      {/* Questions list */}
      <div className="mt-6 space-y-6">
        {questions.map((q, qIndex) => {
          const feedbackItem = result?.feedback?.find(f => f.questionId === q.id);
          const isQuestionCorrect = feedbackItem?.isCorrect;

          return (
            <div key={q.id} className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-3">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {qIndex + 1}
                </span>
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  {q.question_text}
                </p>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 gap-2 pl-7">
                {q.options.map((opt, optIndex) => {
                  const isSelected = selectedAnswers[q.id] === optIndex;
                  let optStyle = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700';

                  if (submitted) {
                    if (optIndex === feedbackItem?.correctOptionIndex) {
                      optStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                    } else if (isSelected && !isQuestionCorrect) {
                      optStyle = 'border-red-400 bg-red-50 text-red-900 line-through';
                    } else {
                      optStyle = 'border-slate-100 opacity-60 text-slate-500';
                    }
                  } else if (isSelected) {
                    optStyle = 'border-brand-600 bg-brand-50 text-brand-900 font-semibold';
                  }

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, optIndex)}
                      className={`text-left text-xs px-4 py-2.5 rounded-xl border transition-all ${optStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {/* Explanation after submission */}
              {submitted && feedbackItem && (
                <div className={`mt-2 pl-7 text-xs p-3 rounded-xl flex items-start gap-2 ${
                  isQuestionCorrect ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' : 'bg-amber-50 text-amber-800 border border-amber-100'
                }`}>
                  {isQuestionCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold">{isQuestionCorrect ? 'Correct!' : 'Incorrect.'} </span>
                    <span>{feedbackItem.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action footer */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {Object.keys(selectedAnswers).length} of {questions.length} answered
        </span>

        {submitted ? (
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Self-Check</span>
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={Object.keys(selectedAnswers).length === 0}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 transition-all shadow"
          >
            <span>Evaluate Readiness</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
