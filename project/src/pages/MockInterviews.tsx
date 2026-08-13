import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { aptitudeQuestions } from '../data/aptitudeQuestions';
import { coreCsQuestions } from '../data/coreCsQuestions';
import type { Interview } from '../lib/types';
import {
  Users, Clock, Trophy, ArrowRight, ArrowLeft, CheckCircle2,
  XCircle, Target, Brain, RotateCcw, MessageSquare
} from 'lucide-react';

type Round = 1 | 2;

interface InterviewQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  difficulty: string;
  points: number;
  round: number;
}

export default function MockInterviews() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'select' | 'taking' | 'results' | 'history'>('select');
  const [round, setRound] = useState<Round>(1);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [pastInterviews, setPastInterviews] = useState<Interview[]>([]);
  const [result, setResult] = useState<Interview | null>(null);

  useEffect(() => {
    async function loadHistory() {
      if (!profile?.id) return;
      const { data } = await supabase.from('interviews').select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
      setPastInterviews((data || []) as Interview[]);
    }
    loadHistory();
  }, [profile?.id]);

  useEffect(() => {
    if (phase === 'taking') {
      const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
      return () => clearInterval(interval);
    }
  }, [phase, startTime]);

  function startInterview(selectedRound: Round) {
    let pool: InterviewQuestion[] = [];

    if (selectedRound === 1) {
      // Round 1: Aptitude + Technical Fundamentals
      const apt = aptitudeQuestions.slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.topic, difficulty: q.difficulty, points: q.points, round: 1,
      }));
      const cs = coreCsQuestions.filter(q => q.difficulty === 'Easy').slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.subject, difficulty: q.difficulty, points: q.points, round: 1,
      }));
      pool = [...apt, ...cs];
    } else {
      // Round 2: DSA + Technical Interview
      const dsaQ = aptitudeQuestions.filter(q => ['Probability', 'Number Systems', 'Permutations'].includes(q.subtopic)).slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: 'DSA', difficulty: q.difficulty, points: q.points, round: 2,
      }));
      const tech = coreCsQuestions.filter(q => q.difficulty === 'Medium').slice(0, 5).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.subject, difficulty: q.difficulty, points: q.points, round: 2,
      }));
      pool = [...dsaQ, ...tech];
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setAnswers({});
    setCurrentQ(0);
    setStartTime(Date.now());
    setElapsed(0);
    setRound(selectedRound);
    setPhase('taking');
  }

  async function submitInterview() {
    if (!profile?.id) return;
    const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const total = questions.length;
    const score = total > 0 ? (correct / total) * 100 : 0;

    const feedback = {
      topics: questions.map((q, i) => ({
        topic: q.topic,
        correct: answers[i] === q.correctAnswer,
        explanation: q.explanation,
      })),
      overall: score >= 70 ? 'Strong performance. Ready for placement interviews.' : 'Needs improvement. Focus on weak areas.',
    };

    const { data } = await supabase.from('interviews').insert({
      user_id: profile.id,
      round,
      total,
      correct,
      score,
      feedback,
    }).select().single();

    setResult(data as Interview);
    setPhase('results');
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // SELECT PHASE
  if (phase === 'select') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Mock Interviews</h1>
          <p className="text-slate-500 mt-1">Practice realistic interview rounds with AI evaluation</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="card p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">1</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Round 1: Aptitude + Technical</h3>
                <p className="text-sm text-slate-500 mt-1">Aptitude questions and fundamental CS concepts</p>
              </div>
            </div>
            <div className="space-y-1.5 mb-4 text-sm text-slate-500">
              <p>• 10 questions (5 aptitude + 5 technical)</p>
              <p>• Timed assessment</p>
              <p>• AI feedback and scoring</p>
            </div>
            <button onClick={() => startInterview(1)} className="btn-primary w-full flex items-center justify-center gap-2">
              Start Round 1 <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="card p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                <span className="text-white font-bold text-lg">2</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Round 2: DSA + Technical</h3>
                <p className="text-sm text-slate-500 mt-1">DSA problems and intermediate technical questions</p>
              </div>
            </div>
            <div className="space-y-1.5 mb-4 text-sm text-slate-500">
              <p>• 10 questions (5 DSA + 5 technical)</p>
              <p>• Timed assessment</p>
              <p>• AI feedback and scoring</p>
            </div>
            <button onClick={() => startInterview(2)} className="btn-primary w-full flex items-center justify-center gap-2">
              Start Round 2 <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* History */}
        {pastInterviews.length > 0 && (
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4">Interview History</h3>
            <div className="space-y-2">
              {pastInterviews.map(i => (
                <div key={i.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-200">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Round {i.round}</p>
                    <p className="text-xs text-slate-400">{new Date(i.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600">{i.correct}/{i.total}</span>
                    <span className="font-bold text-indigo-600">{Math.round(i.score)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pastInterviews.length === 0 && (
          <div className="card p-6 bg-amber-50/50 border-amber-100">
            <div className="flex items-center gap-2 text-sm text-amber-700">
              <MessageSquare className="w-5 h-5" />
              <p>No mock interviews completed yet. Your interview readiness will show as "Not Assessed" until you complete at least one.</p>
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
            <span className="text-sm font-medium text-slate-700">Round {round} · Question {currentQ + 1} of {questions.length}</span>
            <span className="text-sm text-slate-500 flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatTime(elapsed)}</span>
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
              <button key={i} onClick={() => setAnswers({ ...answers, [currentQ]: i })}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${answers[currentQ] === i ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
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
            <button onClick={submitInterview} className="btn-primary flex-1 flex items-center justify-center gap-2">
              Submit Interview <CheckCircle2 className="w-5 h-5" />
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
    const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
    const feedback = result.feedback as { overall: string; topics: Array<{ topic: string; correct: boolean; explanation: string }> };
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card p-8 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${accuracy >= 70 ? 'bg-green-100' : accuracy >= 40 ? 'bg-amber-100' : 'bg-red-100'}`}>
            <Trophy className={`w-10 h-10 ${accuracy >= 70 ? 'text-green-600' : accuracy >= 40 ? 'text-amber-600' : 'text-red-600'}`} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">{result.correct} / {result.total}</h2>
          <p className="text-slate-500 mt-1">Round {result.round} Complete!</p>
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

        {/* AI Feedback */}
        <div className="card p-6">
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-600" />
            AI Interview Feedback
          </h3>
          <p className="text-sm text-slate-600 mb-4">{feedback?.overall || 'Assessment completed.'}</p>
          <div className="space-y-3">
            {feedback?.topics?.map((t, i) => (
              <div key={i} className="p-3 rounded-lg border border-slate-200">
                <div className="flex items-start gap-2">
                  {t.correct ? <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" /> : <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                  <div>
                    <p className="text-sm font-medium text-slate-700">{t.topic}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{t.explanation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => setPhase('select')} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> New Interview
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return null;
}
