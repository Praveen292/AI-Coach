import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { dsaProblems, dsaTopics, type DsaProblem } from '../data/dsaProblems';
import { getDailyRecommendation } from '../lib/recommendations';
import type { Submission } from '../lib/types';
import {
  Code2, ExternalLink, Filter, Search, Clock, Star, Trophy,
  CheckCircle2, Calendar, BookOpen, ArrowRight, Zap
} from 'lucide-react';

export default function DsaPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    async function loadSubmissions() {
      if (!profile?.id) return;
      const { data } = await supabase.from('submissions').select('*').eq('user_id', profile.id);
      setSubmissions((data || []) as Submission[]);
      setLoading(false);
    }
    loadSubmissions();
  }, [profile?.id]);

  const solvedIds = useMemo(() => new Set(submissions.filter(s => s.result === 'Accepted').map(s => s.problem_id)), [submissions]);
  const attemptedIds = useMemo(() => new Set(submissions.map(s => s.problem_id)), [submissions]);

  const dailyProblem = useMemo(() => getDailyRecommendation([], submissions), [submissions]);

  const filtered = useMemo(() => {
    let result = dsaProblems.filter(p => p.isActive);
    if (search) result = result.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
    if (topicFilter !== 'All') result = result.filter(p => p.topic === topicFilter);
    if (difficultyFilter !== 'All') result = result.filter(p => p.difficulty === difficultyFilter);
    if (statusFilter === 'Solved') result = result.filter(p => solvedIds.has(p.id));
    if (statusFilter === 'Unsolved') result = result.filter(p => !solvedIds.has(p.id));
    if (statusFilter === 'Attempted') result = result.filter(p => attemptedIds.has(p.id) && !solvedIds.has(p.id));
    return result;
  }, [search, topicFilter, difficultyFilter, statusFilter, solvedIds, attemptedIds]);

  const stats = useMemo(() => ({
    total: dsaProblems.length,
    easy: dsaProblems.filter(p => p.difficulty === 'Easy').length,
    medium: dsaProblems.filter(p => p.difficulty === 'Medium').length,
    hard: dsaProblems.filter(p => p.difficulty === 'Hard').length,
    solved: solvedIds.size,
  }), [solvedIds]);

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-pulse-soft text-slate-400">Loading DSA problems...</div></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">DSA Practice</h1>
          <p className="text-slate-500 mt-1">{dsaProblems.length} problems with real LeetCode links</p>
        </div>
        <button onClick={() => navigate('/dsa/resources')} className="btn-secondary flex items-center gap-2">
          <BookOpen className="w-4 h-4" /> DSA Resources
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Total Problems</p>
          <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-green-600">Easy</p>
          <p className="text-2xl font-bold text-slate-900">{stats.easy}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-amber-600">Medium</p>
          <p className="text-2xl font-bold text-slate-900">{stats.medium}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-red-600">Hard</p>
          <p className="text-2xl font-bold text-slate-900">{stats.hard}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-indigo-600">Solved</p>
          <p className="text-2xl font-bold text-indigo-600">{stats.solved}</p>
        </div>
      </div>

      {/* Daily recommendation */}
      {dailyProblem && (
        <div className="card p-6 bg-gradient-to-br from-indigo-50/50 to-violet-50/50 border-indigo-100">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900">Today's Recommended Problem</h3>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="font-semibold text-slate-900 text-lg">{dailyProblem.title}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="badge bg-indigo-100 text-indigo-700">{dailyProblem.topic}</span>
                <span className={`badge ${
                  dailyProblem.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                  dailyProblem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>{dailyProblem.difficulty}</span>
                <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {dailyProblem.estimatedTime} min</span>
                <span className="text-xs text-slate-500 flex items-center gap-1"><Star className="w-3 h-3" /> {dailyProblem.points} pts</span>
              </div>
            </div>
            <a href={dailyProblem.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center gap-2">
              Open in LeetCode <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-48 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search problems..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)} className="input-field w-auto">
            <option value="All">All Topics</option>
            {dsaTopics.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className="input-field w-auto">
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
            <option value="All">All Status</option>
            <option value="Solved">Solved</option>
            <option value="Unsolved">Unsolved</option>
            <option value="Attempted">Attempted</option>
          </select>
        </div>
      </div>

      {/* Problem list */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="card p-12 text-center text-slate-400">No problems match your filters</div>
        ) : (
          filtered.map((p) => {
            const solved = solvedIds.has(p.id);
            const attempted = attemptedIds.has(p.id);
            return (
              <div key={p.id} className="card p-4 hover:border-indigo-200 transition-all">
                <div className="flex items-center gap-4">
                  {/* Status icon */}
                  <div className="flex-shrink-0">
                    {solved ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : attempted ? (
                      <Zap className="w-6 h-6 text-amber-500" />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-slate-200" />
                    )}
                  </div>

                  {/* Problem info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {p.leetcodeProblemNumber && (
                        <span className="text-xs text-slate-400">#{p.leetcodeProblemNumber}</span>
                      )}
                      <p className="font-medium text-slate-900">{p.title}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="badge bg-slate-100 text-slate-600">{p.topic}</span>
                      <span className={`badge ${
                        p.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        p.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>{p.difficulty}</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {p.estimatedTime}m</span>
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Star className="w-3 h-3" /> {p.points}pts</span>
                    </div>
                  </div>

                  {/* Action */}
                  <a
                    href={p.leetcodeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost text-indigo-600 hover:bg-indigo-50 flex items-center gap-1.5 text-sm whitespace-nowrap"
                  >
                    Solve <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>

      <p className="text-xs text-slate-400 text-center">
        Showing {filtered.length} of {dsaProblems.length} problems. Solve on LeetCode and use the Chrome Extension to sync your submissions.
      </p>
    </div>
  );
}
