// AI Placement Coach - Background Service Worker

const SUPABASE_URL = 'https://0ec90b57d6e95fcbda19832f.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw';

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SUBMISSION_DETECTED') {
    handleSubmission(message.data, sender.tab);
    sendResponse({ status: 'received' });
  }
  return true;
});

async function handleSubmission(data, tab) {
  // Get session from storage
  const { session, autoSync } = await chrome.storage.local.get(['session', 'autoSync']);

  if (!session) {
    console.log('[AI Coach] No session - skipping sync');
    return;
  }

  if (autoSync === false) {
    console.log('[AI Coach] Auto-sync disabled - skipping');
    return;
  }

  try {
    const submission = {
      problem_id: data.problemId,
      problem_title: data.problemTitle,
      leetcode_url: data.leetcodeUrl,
      leetcode_number: data.leetcodeNumber || null,
      language: data.language || 'Python',
      result: data.result,
      code: data.code || null,
      time_complexity: data.timeComplexity || null,
      space_complexity: data.spaceComplexity || null,
      ai_analysis: {},
    };

    const res = await fetch(`${SUPABASE_URL}/rest/v1/submissions`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(submission),
    });

    if (res.ok) {
      console.log('[AI Coach] Submission synced successfully');

      // Update sync history
      const { syncHistory } = await chrome.storage.local.get(['syncHistory']);
      const history = syncHistory || [];
      history.unshift({
        problemTitle: data.problemTitle,
        result: data.result,
        timestamp: new Date().toLocaleTimeString(),
      });
      await chrome.storage.local.set({ syncHistory: history.slice(0, 10) });

      // Show notification
      chrome.action.setBadgeText({ text: '✓', tabId: tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#22c55e' });
      setTimeout(() => chrome.action.setBadgeText({ text: '', tabId: tab.id }), 3000);
    } else {
      console.error('[AI Coach] Sync failed:', await res.text());
      chrome.action.setBadgeText({ text: '!', tabId: tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
    }
  } catch (err) {
    console.error('[AI Coach] Sync error:', err.message);
  }
}
