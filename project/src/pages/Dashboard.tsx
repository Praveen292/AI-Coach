import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { calculateReadiness, type ReadinessResult } from '../lib/readiness';
import { generateRecommendations, type Recommendation } from '../lib/recommendations';
import { logisticRegressionPredict, kmeansCluster, decisionTreeRoute } from '../lib/mlEngine';
import type { PracticeResult, Submission, Assessment, Interview } from '../lib/types';
import {
  TrendingUp, Target, Code2, Flame, Brain, BookOpen,
  AlertCircle, ArrowRight, HelpCircle, Sparkles, Activity,
  CheckCircle2, Clock, Zap, Users
} from 'lucide-react';

export default function Dashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [practiceResults, setPracticeResults] = useState<PracticeResult[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScoreBreakdown, setShowScoreBreakdown] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!profile?.id) return;
      const [pr, sub, asmt, int] = await Promise.all([
        supabase.from('practice_results').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('submissions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('assessments').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('interviews').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      ]);

      setPracticeResults((pr.data || []) as PracticeResult[]);
      setSubmissions((sub.data || []) as Submission[]);
      setAssessments((asmt.data || []) as Assessment[]);
      setInterviews((int.data || []) as Interview[]);
      setLoading(false);
    }
    loadData();
  }, [profile?.id]);

  const readiness = useMemo(
    () => calculateReadiness(practiceResults, submissions, assessments, interviews, profile?.streak || 0),
    [practiceResults, submissions, assessments, interviews, profile?.streak]
  );

  const recommendations = useMemo(
    () => generateRecommendations(practiceResults, submissions, profile?.current_level || 1, profile?.programming_language || 'Python'),
    [practiceResults, submissions, profile?.current_level, profile?.programming_language]
  );

  const lrPrediction = useMemo(() => logisticRegressionPredict(readiness), [readiness]);
  const kmeansResult = useMemo(() => kmeansCluster(readiness), [readiness]);
  const dtRoute = useMemo(() => decisionTreeRoute(practiceResults, profile?.current_level || 1), [practiceResults, profile?.current_level]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-pulse-soft text-slate-400">Loading your dashboard...</div>
      </div>
    );
  }

  const firstName = profile?.full_name?.split(' ')[0] || 'Student';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">{greeting}, {firstName}!</h1>
        <p className="text-slate-500 mt-1">Here's your placement preparation overview</p>
      </div>

      {/* Top stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp}
          label="Overall Readiness"
          value={`${readiness.overall}%`}
          color="indigo"
          onClick={() => setShowScoreBreakdown(!showScoreBreakdown)}
        />
        <StatCard
          icon={Target}
          label="Interview Readiness"
          value={readiness.interviewReadiness !== null ? `${readiness.interviewReadiness}%` : 'Not Assessed'}
          color={readiness.interviewReadiness !== null ? 'green' : 'slate'}
        />
        <StatCard
          icon={Code2}
          label="DSA Problems Solved"
          value={`${readiness.dsaSolved}`}
          subtext={`${readiness.dsaAccuracy}% accuracy`}
          color="violet"
        />
        <StatCard
          icon={Flame}
          label="Learning Streak"
          value={`${profile?.streak || 0} days`}
          color="orange"
        />
      </div>

      {/* Score breakdown */}
      {showScoreBreakdown && (
        <div className="card p-6 animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900">How is my score calculated?</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">
            Your readiness score = weight × coverage × performance for each module. Coverage prevents getting full credit from few questions; performance reflects your accuracy.
          </p>
          <div className="space-y-3">
            {readiness.components.map((c) => (
              <div key={c.name} className="flex items-center gap-3">
                <div className="w-32 text-sm font-medium text-slate-700">{c.name}</div>
                <div className="flex-1 h-6 bg-slate-100 rounded-lg overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${c.contribution * 5}%` }}
                  />
                </div>
                <div className="w-20 text-right text-sm text-slate-600">
                  {c.contribution.toFixed(1)} / {c.weight}
                </div>
                <div className="w-24 text-right text-xs text-slate-400">
                  {Math.round(c.coverage * 100)}% coverage
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column - Readiness breakdown */}
        <div className="lg:col-span-2 space-y-6">
          {/* Readiness breakdown */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              Readiness Breakdown
            </h3>
            <div className="space-y-3">
              {readiness.components.map((c) => (
                <div key={c.name} className="flex items-center gap-3">
                  <div className="w-28 text-sm font-medium text-slate-700">{c.name}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            c.status === 'Not Started' || c.status === 'Not Assessed'
                              ? 'bg-slate-300'
                              : c.status === 'Completed'
                              ? 'bg-green-500'
                              : 'bg-indigo-500'
                          }`}
                          style={{ width: `${Math.max(c.coverage * c.performance * 100, c.coverage > 0 ? 5 : 0)}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500 w-16 text-right">
                        {c.status === 'Not Assessed' ? 'N/A' : `${Math.round(c.coverage * c.performance * 100)}%`}
                      </span>
                    </div>
                  </div>
                  <span className={`badge w-24 text-center justify-center ${
                    c.status === 'Completed' ? 'bg-green-100 text-green-700' :
                    c.status === 'In Progress' ? 'bg-indigo-100 text-indigo-700' :
                    c.status === 'Not Assessed' ? 'bg-slate-100 text-slate-500' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              AI Coach Recommendations
            </h3>
            {recommendations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400">Start practicing to get personalized recommendations!</p>
                <button onClick={() => navigate('/journey')} className="btn-primary mt-4">
                  Start Learning
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendations.map((rec, i) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all duration-200">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{rec.title}</p>
                        <p className="text-sm text-slate-500 mt-1">{rec.description}</p>
                        <p className="text-xs text-indigo-600 mt-2 italic">{rec.reason}</p>
                      </div>
                      <button
                        onClick={() => {
                          if (rec.type === 'dsa') navigate('/dsa');
                          else if (rec.topic) navigate(`/practice/${rec.type === 'practice' ? 'aptitude' : rec.type}`);
                          else navigate('/journey');
                        }}
                        className="btn-ghost text-indigo-600 hover:bg-indigo-50 whitespace-nowrap text-sm"
                      >
                        {rec.action} <ArrowRight className="w-4 h-4 inline" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ML Predictions */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-indigo-600" />
              AI Learning Profile
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <p className="text-xs font-medium text-indigo-600 mb-1">Logistic Regression</p>
                <p className="font-bold text-slate-900">{lrPrediction.prediction}</p>
                <p className="text-xs text-slate-500 mt-1">{lrPrediction.confidence}% confidence</p>
              </div>
              <div className="p-4 rounded-xl bg-violet-50/50 border border-violet-100">
                <p className="text-xs font-medium text-violet-600 mb-1">K-Means Cluster</p>
                <p className="font-bold text-slate-900">{kmeansResult.prediction}</p>
                <p className="text-xs text-slate-500 mt-1">{kmeansResult.confidence}% match</p>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <p className="text-xs font-medium text-emerald-600 mb-1">Decision Tree Route</p>
                <p className="font-bold text-slate-900 text-sm">{dtRoute.prediction}</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Predictions are based on your real performance data using deterministic ML-style algorithms (Logistic Regression, Decision Tree, Random Forest, K-Means).
            </p>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Current Level */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-3">Current Level</h3>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-xl">{profile?.current_level || 1}</span>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Level {profile?.current_level || 1}</p>
                <p className="text-sm text-slate-500">
                  {profile?.current_level === 1 && 'Aptitude Fundamentals'}
                  {profile?.current_level === 2 && 'Advanced Aptitude'}
                  {profile?.current_level === 3 && 'Programming Foundation'}
                  {profile?.current_level === 4 && 'Problem Solving'}
                  {profile?.current_level === 5 && 'DSA Fundamentals'}
                  {profile?.current_level === 6 && 'Advanced DSA'}
                  {profile?.current_level === 7 && 'Core CS - Part 1'}
                  {profile?.current_level === 8 && 'Core CS - Part 2'}
                  {profile?.current_level === 9 && 'System Design'}
                  {profile?.current_level === 10 && 'Assessment & Mock Interviews'}
                </p>
              </div>
            </div>
            <button onClick={() => navigate('/journey')} className="btn-secondary w-full mt-4 text-sm">
              View Learning Journey
            </button>
          </div>

          {/* Quick stats */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-3">Activity Summary</h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Clock className="w-4 h-4" /> Total Questions</span>
                <span className="font-semibold text-slate-900">{readiness.totalQuestionsAnswered}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Practice Sessions</span>
                <span className="font-semibold text-slate-900">{practiceResults.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Zap className="w-4 h-4" /> Submissions</span>
                <span className="font-semibold text-slate-900">{submissions.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Target className="w-4 h-4" /> Assessments</span>
                <span className="font-semibold text-slate-900">{assessments.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-2"><Users className="w-4 h-4" /> Mock Interviews</span>
                <span className="font-semibold text-slate-900">{interviews.length}</span>
              </div>
            </div>
          </div>

          {/* Weak areas */}
          {readiness.components.filter(c => c.status === 'In Progress' && c.performance < 0.6).length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Areas to Improve
              </h3>
              <div className="space-y-2">
                {readiness.components
                  .filter(c => c.status === 'In Progress' && c.performance < 0.6)
                  .map(c => (
                    <div key={c.name} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{c.name}</span>
                      <span className="text-amber-600 font-medium">{Math.round(c.performance * 100)}%</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Quick actions */}
          <div className="card p-6">
            <h3 className="font-bold text-slate-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button onClick={() => navigate('/dsa')} className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all">
                <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><Code2 className="w-4 h-4 text-indigo-500" /> Practice DSA</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button onClick={() => navigate('/practice/aptitude')} className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all">
                <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><BookOpen className="w-4 h-4 text-indigo-500" /> Practice Aptitude</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button onClick={() => navigate('/interviews')} className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all">
                <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><Target className="w-4 h-4 text-indigo-500" /> Take Mock Interview</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button onClick={() => navigate('/ai-chat')} className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-all">
                <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><Brain className="w-4 h-4 text-indigo-500" /> Ask AI Coach</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color, onClick }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  subtext?: string;
  color: 'indigo' | 'green' | 'violet' | 'orange' | 'slate';
  onClick?: () => void;
}) {
  const colors = {
    indigo: 'from-indigo-500 to-indigo-600',
    green: 'from-green-500 to-green-600',
    violet: 'from-violet-500 to-violet-600',
    orange: 'from-orange-500 to-orange-600',
    slate: 'from-slate-400 to-slate-500',
  };
  return (
    <div
      onClick={onClick}
      className={`card p-4 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-xs text-slate-500 font-medium">{label}</p>
      <p className="text-xl font-bold text-slate-900 mt-0.5">{value}</p>
      {subtext && <p className="text-xs text-slate-400 mt-0.5">{subtext}</p>}
    </div>
  );
}
