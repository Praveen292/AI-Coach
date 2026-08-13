import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import type { Submission } from '../lib/types';
import {
  Chrome, CheckCircle2, XCircle, Loader2, RefreshCw,
  ExternalLink, Code2, Clock, AlertCircle
} from 'lucide-react';

export default function ExtensionSync() {
  const { profile } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [manualUrl, setManualUrl] = useState('');
  const [manualResult, setManualResult] = useState<'Accepted' | 'Wrong Answer' | 'Time Limit Exceeded' | 'Runtime Error'>('Accepted');
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadSubmissions() {
      if (!profile?.id) return;
      const { data } = await supabase.from('submissions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
      setSubmissions((data || []) as Submission[]);
      setLoading(false);
    }
    loadSubmissions();
  }, [profile?.id]);

  async function manualSync() {
    if (!profile?.id || !manualUrl.trim()) return;
    setSyncing(true);
    setSyncMsg(null);

    // Extract problem info from URL
    const url = manualUrl.trim();
    const problemMatch = url.match(/problems\/([^/]+)/);
    const problemSlug = problemMatch ? problemMatch[1].replace(/-/g, ' ') : 'Unknown Problem';
    const problemId = problemMatch ? problemMatch[1] : `manual-${Date.now()}`;

    const { data, error } = await supabase.from('submissions').insert({
      user_id: profile.id,
      problem_id: problemId,
      problem_title: problemSlug,
      leetcode_url: url,
      leetcode_number: null,
      language: profile.programming_language,
      result: manualResult,
      code: null,
      time_complexity: null,
      space_complexity: null,
      ai_analysis: {},
    }).select().single();

    if (error) {
      setSyncMsg(`Sync failed: ${error.message}`);
    } else {
      setSyncMsg('Submission synced successfully!');
      setSubmissions(prev => [data as Submission, ...prev]);
      setManualUrl('');
    }
    setSyncing(false);
  }

  const acceptedCount = submissions.filter(s => s.result === 'Accepted').length;
  const totalCount = submissions.length;

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="animate-pulse-soft text-slate-400">Loading submissions...</div></div>;
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Extension Sync</h1>
        <p className="text-slate-500 mt-1">Sync your LeetCode submissions via Chrome Extension or manual entry</p>
      </div>

      {/* Connection status */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <Chrome className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Chrome Extension Status</h3>
            <p className="text-sm text-slate-500">LeetCode submission synchronization</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
            <span className="text-sm text-slate-600">Backend Connection</span>
            <span className="flex items-center gap-1.5 text-sm text-green-600">
              <CheckCircle2 className="w-4 h-4" /> Connected
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
            <span className="text-sm text-slate-600">Logged In User</span>
            <span className="text-sm font-medium text-slate-900">{profile?.full_name}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
            <span className="text-sm text-slate-600">Total Submissions</span>
            <span className="text-sm font-medium text-slate-900">{totalCount}</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
            <span className="text-sm text-slate-600">Accepted Submissions</span>
            <span className="text-sm font-medium text-green-600">{acceptedCount}</span>
          </div>
        </div>
      </div>

      {/* Manual sync */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-2">Manual Submission Entry</h3>
        <p className="text-sm text-slate-500 mb-4">
          Don't have the Chrome Extension? Manually log a LeetCode submission by pasting the problem URL and selecting the result.
        </p>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="https://leetcode.com/problems/two-sum/"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            className="input-field"
          />
          <select value={manualResult} onChange={(e) => setManualResult(e.target.value as any)} className="input-field">
            <option value="Accepted">Accepted</option>
            <option value="Wrong Answer">Wrong Answer</option>
            <option value="Time Limit Exceeded">Time Limit Exceeded</option>
            <option value="Runtime Error">Runtime Error</option>
          </select>
          <button onClick={manualSync} disabled={syncing || !manualUrl.trim()} className="btn-primary flex items-center gap-2">
            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Sync Submission
          </button>
          {syncMsg && (
            <div className={`p-3 rounded-lg text-sm ${syncMsg.includes('failed') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
              {syncMsg}
            </div>
          )}
        </div>
      </div>

      {/* Extension instructions */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-3">Chrome Extension Setup</h3>
        <div className="space-y-2 text-sm text-slate-600">
          <p>1. Download the extension files from the <code className="px-1.5 py-0.5 bg-slate-100 rounded">/extension</code> directory</p>
          <p>2. Open <code className="px-1.5 py-0.5 bg-slate-100 rounded">chrome://extensions</code> in Chrome</p>
          <p>3. Enable "Developer mode" in the top right</p>
          <p>4. Click "Load unpacked" and select the extension directory</p>
          <p>5. The extension will automatically detect LeetCode submissions and sync them to your account</p>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-700">
            The extension communicates directly with the backend (Supabase), not the frontend. Your submissions are stored securely and used for AI analysis and recommendations.
          </p>
        </div>
      </div>

      {/* Recent submissions */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4">Recent Submissions</h3>
        {submissions.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Code2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No submissions yet. Solve problems on LeetCode and sync them here!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {submissions.slice(0, 10).map(s => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200">
                {s.result === 'Accepted' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{s.problem_title}</p>
                  <p className="text-xs text-slate-400">{s.language} · {new Date(s.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`badge ${s.result === 'Accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {s.result}
                </span>
                {s.leetcode_url && (
                  <a href={s.leetcode_url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-indigo-500">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
