import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Supabase client (service role for backend operations)
const supabaseUrl = process.env.SUPABASE_URL || 'https://0ec90b57d6e95fcbda19832f.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// ML service URL
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

// ===== Health Check =====
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AI Placement Coach Backend',
    timestamp: new Date().toISOString(),
    supabase: supabaseUrl ? 'configured' : 'not configured',
  });
});

// ===== ML Service Health =====
app.get('/api/ml/health', async (req, res) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/health`);
    if (response.ok) {
      const data = await response.json();
      res.json({ status: 'ok', ml_service: data });
    } else {
      res.status(503).json({ status: 'error', message: 'ML service unavailable' });
    }
  } catch (err) {
    res.status(503).json({ status: 'error', message: 'ML service not reachable' });
  }
});

// ===== ML Predict =====
app.post('/api/ml/predict', async (req, res) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    if (response.ok) {
      const data = await response.json();
      res.json(data);
    } else {
      res.status(502).json({ error: 'ML prediction failed' });
    }
  } catch (err) {
    res.status(503).json({ error: 'ML service not reachable' });
  }
});

// ===== ML Train =====
app.post('/api/ml/train', async (req, res) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/train`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body || {}),
    });
    if (response.ok) {
      const data = await response.json();
      res.json(data);
    } else {
      res.status(502).json({ error: 'ML training failed' });
    }
  } catch (err) {
    res.status(503).json({ error: 'ML service not reachable' });
  }
});

// ===== Extension Sync Endpoint =====
app.post('/api/sync/submission', async (req, res) => {
  try {
    const { userId, problemId, problemTitle, leetcodeUrl, language, result, code } = req.body;

    if (!userId || !problemId || !problemTitle) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data, error } = await supabase.from('submissions').insert({
      user_id: userId,
      problem_id: problemId,
      problem_title: problemTitle,
      leetcode_url: leetcodeUrl,
      language: language || 'Python',
      result: result || 'Unknown',
      code: code || null,
      ai_analysis: {},
    }).select().single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({ status: 'synced', data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== Get User Stats =====
app.get('/api/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const [practiceRes, subRes, asmtRes, intRes] = await Promise.all([
      supabase.from('practice_results').select('*').eq('user_id', userId),
      supabase.from('submissions').select('*').eq('user_id', userId),
      supabase.from('assessments').select('*').eq('user_id', userId),
      supabase.from('interviews').select('*').eq('user_id', userId),
    ]);

    res.json({
      practiceResults: practiceRes.data || [],
      submissions: subRes.data || [],
      assessments: asmtRes.data || [],
      interviews: intRes.data || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`AI Placement Coach backend running on port ${PORT}`);
  console.log(`ML service URL: ${ML_SERVICE_URL}`);
});
