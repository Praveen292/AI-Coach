import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { calculateReadiness } from '../lib/readiness';
import { randomForestClassify } from '../lib/mlEngine';
import { useEffect, useMemo } from 'react';
import type { PracticeResult, Submission, Assessment, Interview } from '../lib/types';
import {
  User, Mail, Code2, Briefcase, Brain, Target, TrendingUp,
  Save, Loader2, CheckCircle2, Award, Flame
} from 'lucide-react';

export default function Profile() {
  const { profile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [targetRole, setTargetRole] = useState(profile?.target_role || 'Software Engineer');
  const [programmingLanguage, setProgrammingLanguage] = useState(profile?.programming_language || 'Python');

  const [practiceResults, setPracticeResults] = useState<PracticeResult[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);

  useEffect(() => {
    async function loadData() {
      if (!profile?.id) return;
      const [pr, sub, asmt, int] = await Promise.all([
        supabase.from('practice_results').select('*').eq('user_id', profile.id),
        supabase.from('submissions').select('*').eq('user_id', profile.id),
        supabase.from('assessments').select('*').eq('user_id', profile.id),
        supabase.from('interviews').select('*').eq('user_id', profile.id),
      ]);
      setPracticeResults((pr.data || []) as PracticeResult[]);
      setSubmissions((sub.data || []) as Submission[]);
      setAssessments((asmt.data || []) as Assessment[]);
      setInterviews((int.data || []) as Interview[]);
    }
    loadData();
  }, [profile?.id]);

  const readiness = useMemo(
    () => calculateReadiness(practiceResults, submissions, assessments, interviews, profile?.streak || 0),
    [practiceResults, submissions, assessments, interviews, profile?.streak]
  );

  const rfClassification = useMemo(
    () => randomForestClassify(practiceResults, assessments, submissions),
    [practiceResults, assessments, submissions]
  );

  async function handleSave() {
    setLoading(true);
    setError(null);
    setSuccess(false);
    const { error } = await updateProfile({
      full_name: fullName,
      target_role: targetRole,
      programming_language: programmingLanguage,
    });
    if (error) setError(error);
    else {
      setSuccess(true);
      setEditing(false);
    }
    setLoading(false);
  }

  if (!profile) return null;

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Profile</h1>
        <p className="text-slate-500 mt-1">Manage your account and view your learning stats</p>
      </div>

      {success && (
        <div className="p-4 rounded-lg bg-green-50 border border-green-200 flex items-center gap-2 text-sm text-green-700">
          <CheckCircle2 className="w-5 h-5" /> Profile updated successfully!
        </div>
      )}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-3xl">
            {profile.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{profile.full_name}</h2>
            <p className="text-sm text-slate-500">Level {profile.current_level} · {profile.evaluated_level}</p>
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-secondary ml-auto text-sm">
              Edit Profile
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            {editing ? (
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            ) : (
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-lg">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-700">{profile.full_name}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-lg">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-700">{profile.id}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Programming Language</label>
            {editing ? (
              <select value={programmingLanguage} onChange={(e) => setProgrammingLanguage(e.target.value)} className="input-field">
                {['Python', 'C', 'C++', 'Java', 'JavaScript'].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            ) : (
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-lg">
                <Code2 className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-700">{profile.programming_language}</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Target Role</label>
            {editing ? (
              <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="input-field">
                {['Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'Other'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            ) : (
              <div className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-lg">
                <Briefcase className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-700">{profile.target_role}</span>
              </div>
            )}
          </div>
        </div>

        {editing && (
          <div className="flex gap-3 mt-6">
            <button onClick={handleSave} disabled={loading} className="btn-primary flex items-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
            <button onClick={() => { setEditing(false); setFullName(profile.full_name); setTargetRole(profile.target_role); setProgrammingLanguage(profile.programming_language); }} className="btn-secondary">
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Learning stats */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-600" />
          Learning Statistics
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-slate-50 text-center">
            <Target className="w-5 h-5 text-indigo-500 mx-auto mb-1" />
            <p className="text-xs text-slate-500">Overall Readiness</p>
            <p className="text-lg font-bold text-slate-900">{readiness.overall}%</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 text-center">
            <Code2 className="w-5 h-5 text-violet-500 mx-auto mb-1" />
            <p className="text-xs text-slate-500">DSA Solved</p>
            <p className="text-lg font-bold text-slate-900">{readiness.dsaSolved}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 text-center">
            <Flame className="w-5 h-5 text-orange-500 mx-auto mb-1" />
            <p className="text-xs text-slate-500">Streak</p>
            <p className="text-lg font-bold text-slate-900">{profile.streak} days</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 text-center">
            <Award className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xs text-slate-500">Questions Answered</p>
            <p className="text-lg font-bold text-slate-900">{readiness.totalQuestionsAnswered}</p>
          </div>
        </div>
      </div>

      {/* ML Classification */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-indigo-600" />
          AI Skill Classification
        </h3>
        <div className="p-4 rounded-lg bg-indigo-50/50 border border-indigo-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-600">Random Forest Classification:</span>
            <span className="badge bg-indigo-600 text-white">{rfClassification.level}</span>
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-slate-600">Confidence:</span>
            <span className="font-semibold text-slate-900">{Math.round(rfClassification.confidence * 100)}%</span>
          </div>
          <div className="space-y-1.5">
            {Object.entries(rfClassification.features).map(([key, val]) => (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs text-slate-500 w-32">{key}</span>
                <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${val * 100}%` }} />
                </div>
                <span className="text-xs text-slate-500 w-10 text-right">{Math.round(val * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Onboarding info */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4">Onboarding Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Self-Declared Level</p>
            <p className="text-sm font-medium text-slate-900">{profile.self_declared_level}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Evaluated Level</p>
            <p className="text-sm font-medium text-slate-900">{profile.evaluated_level}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Knows DSA</p>
            <p className="text-sm font-medium text-slate-900">{profile.knows_dsa}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50">
            <p className="text-xs text-slate-500">Knows Core CS</p>
            <p className="text-sm font-medium text-slate-900">{profile.knows_core_cs}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
