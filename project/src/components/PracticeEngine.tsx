import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { aptitudeQuestions, type AptitudeQuestion } from '../data/aptitudeQuestions';
import { coreCsQuestions, type CoreCsQuestion } from '../data/coreCsQuestions';
import { Clock, CheckCircle2, XCircle, ArrowRight, ArrowLeft, Trophy, RotateCcw, Target, AlertCircle } from 'lucide-react';

type QuestionType = 'aptitude' | 'programming' | 'problem_solving' | 'DBMS' | 'OS' | 'CN' | 'CO' | 'OOP' | 'system_design';

interface PracticeConfig {
  type: QuestionType;
  topic?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'All';
  count: 5 | 10 | 15 | 20;
  subject?: string;
}

interface SelectedQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  subtopic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  points: number;
  subject?: string;
}

export default function PracticeEngine({ config }: { config: PracticeConfig }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<'config' | 'practice' | 'results'>('config');
  const [questions, setQuestions] = useState<SelectedQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [cfg, setCfg] = useState<PracticeConfig>(config);

  // Timer
  useEffect(() => {
    if (phase === 'practice') {
      const interval = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase, startTime]);

  // Get available topics
  const availableTopics = useMemo(() => {
    if (cfg.type === 'aptitude') {
      const topics = new Set(aptitudeQuestions.map(q => q.subtopic));
      return Array.from(topics);
    }
    if (['DBMS', 'OS', 'CN', 'CO', 'OOP'].includes(cfg.type)) {
      const topics = new Set(coreCsQuestions.filter(q => q.subject === cfg.type).map(q => q.topic));
      return Array.from(topics);
    }
    return [];
  }, [cfg.type]);

  function startPractice() {
    let pool: SelectedQuestion[] = [];

    if (cfg.type === 'aptitude') {
      let filtered = aptitudeQuestions;
      if (cfg.topic && cfg.topic !== 'All') filtered = filtered.filter(q => q.subtopic === cfg.topic);
      if (cfg.difficulty && cfg.difficulty !== 'All') filtered = filtered.filter(q => q.difficulty === cfg.difficulty);
      pool = filtered.map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.topic, subtopic: q.subtopic,
        difficulty: q.difficulty, points: q.points,
      }));
    } else if (['DBMS', 'OS', 'CN', 'CO', 'OOP'].includes(cfg.type)) {
      let filtered = coreCsQuestions.filter(q => q.subject === cfg.type);
      if (cfg.topic && cfg.topic !== 'All') filtered = filtered.filter(q => q.topic === cfg.topic);
      if (cfg.difficulty && cfg.difficulty !== 'All') filtered = filtered.filter(q => q.difficulty === cfg.difficulty);
      pool = filtered.map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: q.topic, subtopic: '',
        difficulty: q.difficulty, points: q.points, subject: q.subject,
      }));
    } else if (cfg.type === 'programming') {
      // Programming practice uses aptitude-style logic questions adapted to programming
      let filtered = aptitudeQuestions.filter(q => q.topic === 'Quantitative Aptitude');
      pool = filtered.slice(0, cfg.count).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: 'Programming', subtopic: 'Basics',
        difficulty: q.difficulty, points: q.points,
      }));
    } else if (cfg.type === 'problem_solving') {
      let filtered = aptitudeQuestions.filter(q => q.topic === 'Logical Reasoning');
      pool = filtered.slice(0, cfg.count).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: 'Problem Solving', subtopic: 'Logic',
        difficulty: q.difficulty, points: q.points,
      }));
    } else if (cfg.type === 'system_design') {
      // System design uses core CS questions related to distributed systems
      let filtered = coreCsQuestions.filter(q => q.subject === 'DBMS' && (q.topic === 'Distributed Databases' || q.topic === 'Transactions'));
      pool = filtered.slice(0, cfg.count).map(q => ({
        id: q.id, question: q.question, options: q.options, correctAnswer: q.correctAnswer,
        explanation: q.explanation, topic: 'System Design', subtopic: '',
        difficulty: q.difficulty, points: q.points,
      }));
    }

    // Shuffle and take count
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(cfg.count, shuffled.length));

    if (selected.length === 0) {
      alert('No questions available for this configuration. Try different filters.');
      return;
    }

    setQuestions(selected);
    setAnswers({});
    setCurrentQ(0);
    setStartTime(Date.now());
    setElapsed(0);
    setPhase('practice');
  }

  async function submitPractice() {
    if (!profile?.id) return;

    const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const total = questions.length;
    const score = total > 0 ? (correct / total) * 100 : 0;
    const points = questions.filter((q, i) => answers[i] === q.correctAnswer).reduce((s, q) => s + q.points, 0);

    // Topic performance
    const topicPerf: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q, i) => {
      const topic = q.subtopic || q.topic;
      if (!topicPerf[topic]) topicPerf[topic] = { correct: 0, total: 0 };
      topicPerf[topic].total += 1;
      if (answers[i] === q.correctAnswer) topicPerf[topic].correct += 1;
    });

    // Weak topics
    const weakTopics = Object.entries(topicPerf)
      .filter(([_, s]) => s.total > 0 && s.correct / s.total < 0.6)
      .map(([t]) => t);

    const answerArray = questions.map((q, i) => ({
      questionId: q.id,
      selected: answers[i] ?? -1,
      correct: answers[i] === q.correctAnswer,
    }));

    const { error } = await supabase.from('practice_results').insert({
      user_id: profile.id,
      type: cfg.type,
      topic: cfg.topic || null,
      difficulty: cfg.difficulty || null,
      total,
      correct,
      score,
      points,
      duration_sec: elapsed,
      topic_performance: topicPerf,
      weak_topics: weakTopics,
      question_ids: questions.map(q => q.id),
      answers: answerArray,
    });

    if (error) {
      console.error('Failed to save practice result:', error.message);
    }

    // Update streak
    const today = new Date().toISOString().split('T')[0];
    if (profile.last_activity_date !== today) {
      const newStreak = (profile.streak || 0) + 1;
      await supabase.from('profiles').update({ streak: newStreak, last_activity_date: today }).eq('id', profile.id);
    }

    setPhase('results');
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // CONFIG PHASE
  if (phase === 'config') {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="card p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-1">Practice Configuration</h2>
          <p className="text-sm text-slate-500 mb-6">Customize your practice session</p>

          {availableTopics.length > 0 && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">Topic</label>
              <select
                value={cfg.topic || 'All'}
                onChange={(e) => setCfg({ ...cfg, topic: e.target.value })}
                className="input-field"
              >
                <option value="All">All Topics</option>
                {availableTopics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">Difficulty</label>
            <div className="grid grid-cols-4 gap-2">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map(d => (
                <button
                  key={d}
                  onClick={() => setCfg({ ...cfg, difficulty: d })}
                  className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                    (cfg.difficulty || 'All') === d
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Number of Questions</label>
            <div className="grid grid-cols-4 gap-2">
              {([5, 10, 15, 20] as const).map(n => (
                <button
                  key={n}
                  onClick={() => setCfg({ ...cfg, count: n })}
                  className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                    cfg.count === n
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button onClick={startPractice} className="btn-primary w-full flex items-center justify-center gap-2">
            Start Practice <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // PRACTICE PHASE
  if (phase === 'practice') {
    const q = questions[currentQ];
    const answered = answers[currentQ] !== undefined;
    const isLast = currentQ === questions.length - 1;

    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
        {/* Progress bar */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">Question {currentQ + 1} of {questions.length}</span>
            <span className="text-sm text-slate-500 flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {formatTime(elapsed)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
              style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge bg-indigo-100 text-indigo-700">{q.topic}</span>
            {q.subtopic && <span className="badge bg-slate-100 text-slate-600">{q.subtopic}</span>}
            <span className={`badge ${
              q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
              q.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>{q.difficulty}</span>
            <span className="text-xs text-slate-400 ml-auto">{q.points} pts</span>
          </div>
          <p className="text-lg font-medium text-slate-900 mb-6">{q.question}</p>

          <div className="space-y-2.5">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setAnswers({ ...answers, [currentQ]: i })}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                  answers[currentQ] === i
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="font-medium text-slate-700">{String.fromCharCode(65 + i)}.</span> {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          <button
            onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
            disabled={currentQ === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          {isLast ? (
            <button
              onClick={submitPractice}
              disabled={!answered}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              Submit Practice <CheckCircle2 className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={() => setCurrentQ(currentQ + 1)}
              disabled={!answered}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // RESULTS PHASE
  if (phase === 'results') {
    const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const total = questions.length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const points = questions.filter((q, i) => answers[i] === q.correctAnswer).reduce((s, q) => s + q.points, 0);

    const topicPerf: Record<string, { correct: number; total: number }> = {};
    questions.forEach((q, i) => {
      const topic = q.subtopic || q.topic;
      if (!topicPerf[topic]) topicPerf[topic] = { correct: 0, total: 0 };
      topicPerf[topic].total += 1;
      if (answers[i] === q.correctAnswer) topicPerf[topic].correct += 1;
    });

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        {/* Score summary */}
        <div className="card p-8 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
            accuracy >= 70 ? 'bg-green-100' : accuracy >= 40 ? 'bg-amber-100' : 'bg-red-100'
          }`}>
            <Trophy className={`w-10 h-10 ${
              accuracy >= 70 ? 'text-green-600' : accuracy >= 40 ? 'text-amber-600' : 'text-red-600'
            }`} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">{correct} / {total}</h2>
          <p className="text-slate-500 mt-1">Practice Complete!</p>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="text-xl font-bold text-slate-900">{accuracy}%</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Time</p>
              <p className="text-xl font-bold text-slate-900">{formatTime(elapsed)}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <p className="text-xs text-slate-500">Points</p>
              <p className="text-xl font-bold text-slate-900">{points}</p>
            </div>
          </div>
        </div>

        {/* Topic performance */}
        <div className="card p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-indigo-600" />
            Topic Performance
          </h3>
          <div className="space-y-3">
            {Object.entries(topicPerf).map(([topic, stats]) => {
              const acc = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
              return (
                <div key={topic} className="flex items-center gap-3">
                  <div className="w-28 text-sm font-medium text-slate-700 truncate">{topic}</div>
                  <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${acc >= 60 ? 'bg-green-500' : 'bg-amber-500'}`}
                      style={{ width: `${acc}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-600 w-16 text-right">{stats.correct}/{stats.total}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review answers */}
        <div className="card p-6">
          <h3 className="font-bold text-slate-900 mb-4">Answer Review</h3>
          <div className="space-y-4">
            {questions.map((q, i) => {
              const isCorrect = answers[i] === q.correctAnswer;
              return (
                <div key={q.id} className="p-4 rounded-lg border border-slate-200">
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{q.question}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        Correct: {q.options[q.correctAnswer]}
                      </p>
                      {!isCorrect && answers[i] !== undefined && (
                        <p className="text-xs text-red-500 mt-0.5">
                          Your answer: {q.options[answers[i]]}
                        </p>
                      )}
                      <p className="text-xs text-slate-400 mt-1.5 italic">{q.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={() => setPhase('config')} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> New Practice
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return null;
}
