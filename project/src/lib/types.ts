export interface Profile {
  id: string;
  full_name: string;
  programming_language: string;
  target_role: string;
  self_declared_level: string;
  evaluated_level: string;
  assessment_score: number;
  confidence: number;
  knows_dsa: string;
  knows_core_cs: string;
  current_level: number;
  streak: number;
  last_activity_date: string;
  created_at: string;
}

export interface PracticeResult {
  id: string;
  user_id: string;
  type: string;
  topic: string | null;
  difficulty: string | null;
  total: number;
  correct: number;
  score: number;
  points: number;
  duration_sec: number;
  topic_performance: Record<string, { correct: number; total: number }>;
  weak_topics: string[];
  question_ids: string[];
  answers: Array<{ questionId: string; selected: number; correct: boolean }>;
  created_at: string;
}

export interface Submission {
  id: string;
  user_id: string;
  problem_id: string;
  problem_title: string;
  leetcode_url: string | null;
  leetcode_number: number | null;
  language: string | null;
  result: string | null;
  code: string | null;
  time_complexity: string | null;
  space_complexity: string | null;
  ai_analysis: Record<string, unknown>;
  created_at: string;
}

export interface Assessment {
  id: string;
  user_id: string;
  type: string;
  total: number;
  correct: number;
  score: number;
  evaluated_level: string | null;
  confidence: number;
  topic_performance: Record<string, { correct: number; total: number }>;
  created_at: string;
}

export interface Interview {
  id: string;
  user_id: string;
  round: number;
  total: number;
  correct: number;
  score: number;
  feedback: Record<string, unknown>;
  created_at: string;
}

export interface Progress {
  id: string;
  user_id: string;
  level: number;
  topic: string | null;
  question_id: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}
