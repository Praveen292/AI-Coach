import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { aptitudeQuestions } from '../data/aptitudeQuestions';
import { coreCsQuestions } from '../data/coreCsQuestions';
import { dsaProblems } from '../data/dsaProblems';
import { evaluateAssessment } from '../lib/mlEngine';
import type { Assessment } from '../lib/types';
import {
  FileCheck, Clock, Trophy, ArrowRight, ArrowLeft, CheckCircle2,
  XCircle, Target, Brain, AlertCircle, RotateCcw
} from 'lucide-react';

type AssessmentType = 'aptitude' | 'dsa' | 'core_cs' | 'programming' | 'mixed';

interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  difficulty: string;
  points: number;
}

export default function Assessments() {
  const { profile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'select' | 'taking' | 'results' | 'history'>('select');
  const [type, setType] = useState<AssessmentType>('mixed');
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<Assessment | null>(null);
  const [evaluation, setEvaluation] = useState<{ evaluatedLevel: string; confidence: number; explanation: string } | null>(null);
  const [pastAssessments, setPastAssessments] = useState<Assessment[]>([]);

  useEffect(() => {
    async function loadHistory() {
      if (!profile?.id) return;
      const { data } = await supabase.from('assessments').select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
      setPastAssessments((data || []) as Assessment[]);
    }
    loadHistory();
  }, [profile?.id]);

  useEffect(() => {
    if (phase === 'taking') {
      const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
      return () => clearInterval(interval);
    }
  }, [phase, startTime]);

  function startAssessment() {
    let pool: AssessmentQuestion[] = [];

    if (type === 'aptitude') {
      pool = aptitudeQuestions.slice(0, 15).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.topic, difficulty: q.difficulty, points: q.points,
      }));
    } else if (type === 'dsa') {
      // DSA assessment uses aptitude questions tagged with DSA-relevant topics
      pool = aptitudeQuestions.filter(q => ['Probability', 'Permutations', 'Combinations', 'Number Systems'].includes(q.subtopic))
        .slice(0, 15).map(q => ({
          id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
          explanation: q.explanation, topic: 'DSA', difficulty: q.difficulty, points: q.points,
        }));
    } else if (type === 'core_cs') {
      pool = coreCsQuestions.slice(0, 15).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.subject, difficulty: q.difficulty, points: q.points,
      }));
    } else if (type === 'programming') {
      pool = aptitudeQuestions.filter(q => ['Percentages', 'Profit & Loss', 'Average', 'Ratio'].includes(q.subtopic))
        .slice(0, 15).map(q => ({
          id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
          explanation: q.explanation, topic: 'Programming', difficulty: q.difficulty, points: q.points,
        }));
    } else {
      // Mixed: combine from all sources
      const apt = aptitudeQuestions.slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.topic, difficulty: q.difficulty, points: q.points,
      }));
      const cs = coreCsQuestions.slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.subject, difficulty: q.difficulty, points: q.points,
      }));
      const dsaQ = aptitudeQuestions.filter(q => ['Probability', 'Number Systems'].includes(q.subtopic)).slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: 'DSA', difficulty: q.difficulty, points: q.points,
      }));
      pool = [...apt, ...cs, ...dsaQ];
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setAnswers({});
    setCurrentQ(0);
    setStartTime(Date.now());
    setElapsed(0);
    setPhase('taking');
  }

  async function submitAssessment() {
    if (!profile?.id) return;

    const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const total = questions.length;
    const score = total > 0 ? (correct / total) * 100 : 0;

    const topicPerf: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q, i) => {
      if (!topicPerf[q.topic]) topicPerf[q.topic] = { correct: 0, total: 0 };
      topicPerf[q.topic].total += 1;
      if (answers[i] === q.correctAnswer) topicPerf[q.topic].correct += 1;
    });

    const { data, error } = await supabase.from('assessments').insert({
      user_id: profile.id,
      type: `assessment_${type}`,
      total,
      correct,
      score,
      evaluated_level: null,
      confidence: 0,
      topic_performance: topicPerf,
    }).select().single();

    if (error) {
      console.error('Assessment save error:', error.message);
    }

    const savedAssessment = data as Assessment;
    setResult(savedAssessment);

    // Evaluate level
    const evalResult = evaluateAssessment(savedAssessment, profile.self_declared_level);
    setEvaluation(evalResult);

    // Update profile with evaluation
    await supabase.from('assessments').update({
      evaluated_level: evalResult.evaluatedLevel,
      confidence: evalResult.confidence,
    }).eq('id', savedAssessment.id);

    await updateProfile({
      evaluated_level: evalResult.evaluatedLevel,
      assessment_score: score,
      confidence: evalResult.confidence,
    });

    setPhase('results');
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const assessmentTypes: { type: AssessmentType; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { type: 'mixed', label: 'Mixed Placement Assessment', desc: 'Comprehensive test covering all areas', icon: Brain },
    { type: 'aptitude', label: 'Aptitude Assessment', desc: 'Quantitative and logical reasoning', icon: Target },
    { type: 'dsa', label: 'DSA Assessment', desc: 'Data structures and algorithms fundamentals', icon: FileCheck },
    { type: 'core_cs', label: 'Core CS Assessment', desc: 'DBMS, OS, CN, OOP, and CO', icon: FileCheck },
    { type: 'programming', label: 'Programming Assessment', desc: 'Programming fundamentals and logic', icon: FileCheck },
  ];

  // SELECT PHASE
  if (phase === 'select') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Assessments</h1>
          <p className="text-slate-500 mt-1">Test your knowledge and get AI-evaluated proficiency levels</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {assessmentTypes.map(at => (
            <div key={at.type} className="card p-6">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                  <at.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{at.label}</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{at.desc}</p>
                </div>
              </div>
              <button
                onClick={() => { setType(at.type); startAssessment(); }}
                className="btn-primary w-full text-sm flex items-center justify-center gap-2"
              >
                Start Assessment <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* History */}
        {pastAssessments.length > 0 && (
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4">Assessment History</h3>
            <div className="space-y-2">
              {pastAssessments.map(a => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{a.type.replace('assessment_', '').replace('_', ' ')}</p>
                    <p className="text-xs text-slate-400">{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600">{a.correct}/{a.total}</span>
                    <span className="font-bold text-indigo-600">{Math.round(a.score)}%</span>
                    {a.evaluated_level && (
                      <span className="badge bg-indigo-100 text-indigo-700">{a.evaluated_level}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // TAKING PHASE
  if (phase === 'taking') {
    const q = questions[currentQ];
    const isLast = currentQ === questions.length - 1;
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">Question {currentQ + 1} of {questions.length}</span>
            <span className="text-sm text-slate-500 flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {formatTime(elapsed)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
              style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge bg-indigo-100 text-indigo-700">{q.topic}</span>
            <span className={`badge ${q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' : q.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{q.difficulty}</span>
          </div>
          <p className="text-lg font-medium text-slate-900 mb-6">{q.question}</p>
          <div className="space-y-2.5">
            {q.options.map((opt, i) => (
              <button key={i}
                onClick={() => setAnswers({ ...answers, [currentQ]: i })}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${answers[currentQ] === i ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <span className="font-medium text-slate-700">{String.fromCharCode(65 + i)}.</span> {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0} className="btn-secondary flex items-center gap-2 disabled:opacity-50">
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          {isLast ? (
            <button onClick={submitAssessment} className="btn-primary flex-1 flex items-center justify-center gap-2">
              Submit Assessment <CheckCircle2 className="w-5 h-5" />
            </button>
          ) : (
            <button onClick={() => setCurrentQ(currentQ + 1)} className="btn-primary flex-1 flex items-center justify-center gap-2">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // RESULTS PHASE
  if (phase === 'results' && result) {
    const correct = result.correct;
    const total = result.total;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card p-8 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${accuracy >= 70 ? 'bg-green-100' : accuracy >= 40 ? 'bg-amber-100' : 'bg-red-100'}`}>
            <Trophy className={`w-10 h-10 ${accuracy >= 70 ? 'text-green-600' : accuracy >= 40 ? 'text-amber-600' : 'text-red-600'}`} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">{correct} / {total}</h2>
          <p className="text-slate-500 mt-1">Assessment Complete!</p>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Score</p>
              <p className="text-xl font-bold text-slate-900">{Math.round(result.score)}%</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Time</p>
              <p className="text-xl font-bold text-slate-900">{formatTime(elapsed)}</p>
            </div>
          </div>
        </div>

        {evaluation && (
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-600" />
              AI Evaluation
            </h3>
            <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-100 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600">Evaluated Level:</span>
                <span className="badge bg-indigo-600 text-white">{evaluation.evaluatedLevel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Confidence:</span>
                <span className="font-semibold text-slate-900">{Math.round(evaluation.confidence * 100)}%</span>
              </div>
            </div>
            <p className="text-sm text-slate-600">{evaluation.explanation}</p>
          </div>
        )}

        {/* Topic performance */}
        {result.topic_performance && Object.keys(result.topic_performance).length > 0 && (
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4">Topic Performance</h3>
            <div className="space-y-3">
              {Object.entries(result.topic_performance as Record<string, { correct: number; total: number }>).map(([topic, stats]) => {
                const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
                return (
                  <div key={topic} className="flex items-center gap-3">
                    <div className="w-28 text-sm font-medium text-slate-700 truncate">{topic}</div>
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${acc >= 60 ? 'bg-green-500' : 'bg-amber-500'}`} style={{ width: `${acc}%` }} />
                    </div>
                    <span className="text-sm text-slate-600 w-16 text-right">{stats.correct}/{stats.total}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={() => setPhase('select')} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> New Assessment
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return null;
}
