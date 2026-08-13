// AI Placement Coach - Chrome Extension Popup Script

const SUPABASE_URL = 'https://0ec90b57d6e95fcbda19832f.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw';

// Use Supabase REST API directly
async function supabaseRequest(path, options = {}) {
  const url = `${SUPABASE_URL}${path}`;
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (options.accessToken) {
    headers['Authorization'] = `Bearer ${options.accessToken}`;
  } else {
    headers['Authorization'] = `Bearer ${SUPABASE_ANON_KEY}`;
  }
  const res = await fetch(url, { ...options, headers });
  return res;
}

async function signIn(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error_description || err.msg || 'Login failed');
  }
  return res.json();
}

async function getProfile(accessToken, userId) {
  const res = await supabaseRequest(`/rest/v1/profiles?id=eq.${userId}&select=*`, {
    accessToken,
  });
  if (!res.ok) throw new Error('Failed to load profile');
  const data = await res.json();
  return data[0];
}

async function insertSubmission(accessToken, submission) {
  const res = await supabaseRequest('/rest/v1/submissions', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(submission),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Sync failed: ${err}`);
  }
  return res.json();
}

// State
let state = {
  session: null,
  profile: null,
  autoSync: true,
  syncHistory: [],
};

// Load state from storage
chrome.storage.local.get(['session', 'autoSync', 'syncHistory'], (result) => {
  state.session = result.session || null;
  state.autoSync = result.autoSync !== false;
  state.syncHistory = result.syncHistory || [];
  render();
  if (state.session) {
    loadProfile();
  }
});

async function loadProfile() {
  try {
    const profile = await getProfile(state.session.access_token, state.session.user.id);
    state.profile = profile;
    render();
  } catch (err) {
    showMessage('Failed to load profile', 'error');
  }
}

function showMessage(msg, type = 'info') {
  const el = document.getElementById('message');
  el.innerHTML = `<div class="msg ${type}">${msg}</div>`;
  setTimeout(() => { el.innerHTML = ''; }, 4000);
}

function render() {
  const connDot = document.getElementById('conn-dot');
  const connStatus = document.getElementById('conn-status');
  const userName = document.getElementById('user-name');
  const loginSection = document.getElementById('login-section');
  const toggle = document.getElementById('auto-sync-toggle');
  const historyEl = document.getElementById('sync-history');

  // Connection status
  if (state.session) {
    connDot.className = 'status-dot connected';
    connStatus.textContent = 'Connected';
    userName.textContent = state.profile?.full_name || state.session.user.email;
    loginSection.style.display = 'none';
  } else {
    connDot.className = 'status-dot disconnected';
    connStatus.textContent = 'Not connected';
    userName.textContent = 'Not logged in';
    loginSection.style.display = 'block';
  }

  // Auto-sync toggle
  toggle.className = state.autoSync ? 'toggle on' : 'toggle';

  // Sync history
  if (state.syncHistory.length === 0) {
    historyEl.innerHTML = '<div class="empty">No syncs yet. Solve a problem on LeetCode!</div>';
  } else {
    historyEl.innerHTML = state.syncHistory.slice(0, 5).map(s => `
      <div class="sync-item">
        <div class="problem">${s.problemTitle}</div>
        <div class="result ${s.result === 'Accepted' ? 'accepted' : 'failed'}">${s.result} · ${s.timestamp}</div>
      </div>
    `).join('');
  }
}

// Login button
document.getElementById('login-btn').addEventListener('click', async () => {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  if (!email || !password) {
    showMessage('Please enter email and password', 'error');
    return;
  }
  try {
    showMessage('Logging in...', 'info');
    const session = await signIn(email, password);
    state.session = session;
    chrome.storage.local.set({ session });
    showMessage('Login successful!', 'success');
    await loadProfile();
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

// Auto-sync toggle
document.getElementById('auto-sync-toggle').addEventListener('click', () => {
  state.autoSync = !state.autoSync;
  chrome.storage.local.set({ autoSync: state.autoSync });
  render();
});

// Manual sync button
document.getElementById('manual-sync-btn').addEventListener('click', async () => {
  if (!state.session) {
    showMessage('Please login first', 'error');
    return;
  }

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];
    if (!tab.url || !tab.url.includes('leetcode.com')) {
      showMessage('Please navigate to a LeetCode problem page', 'error');
      return;
    }

    try {
      // Extract problem info from URL
      const url = tab.url;
      const match = url.match(/problems\/([^/]+)/);
      const problemSlug = match ? match[1].replace(/-/g, ' ') : 'Unknown';
      const problemId = match ? match[1] : `manual-${Date.now()}`;

      // Try to get submission result from the page
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Check for accepted/submitted status on the page
          const accepted = document.querySelector('[data-submission-id] .text-accepted, .success__3Ai7, .text-success');
          const resultEl = document.querySelector('[data-e2e-locator="submission-result"]');
          if (resultEl) {
            return resultEl.textContent.trim();
          }
          if (accepted) return 'Accepted';
          return null;
        },
      }, async (results) => {
        const pageResult = results?.[0]?.result;
        const result = pageResult || 'Accepted';

        const submission = {
          problem_id: problemId,
          problem_title: problemSlug,
          leetcode_url: url,
          leetcode_number: null,
          language: state.profile?.programming_language || 'Python',
          result: result,
          code: null,
          time_complexity: null,
          space_complexity: null,
          ai_analysis: {},
        };

        try {
          await insertSubmission(state.session.access_token, submission);

          // Add to history
          const historyItem = {
            problemTitle: problemSlug,
            result: result,
            timestamp: new Date().toLocaleTimeString(),
          };
          state.syncHistory.unshift(historyItem);
          state.syncHistory = state.syncHistory.slice(0, 10);
          chrome.storage.local.set({ syncHistory: state.syncHistory });

          showMessage('Submission synced successfully!', 'success');
          render();
        } catch (err) {
          showMessage(`Sync failed: ${err.message}`, 'error');
        }
      });
    } catch (err) {
      showMessage(`Sync failed: ${err.message}`, 'error');
    }
  });
});
