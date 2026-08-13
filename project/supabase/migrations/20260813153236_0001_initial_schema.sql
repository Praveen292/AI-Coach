/*
# AI Placement Coach - Initial Schema

## Overview
Creates the full data model for the AI Placement Coach platform: user profiles,
practice results, DSA submissions, assessments, mock interviews, progress tracking,
chat history, and recommendations. All tables are owner-scoped (multi-user with auth).

## Tables
1. `profiles` - extends auth.users with placement-coach-specific fields
   (programming language, target role, self-declared level, evaluated level,
   assessment score, confidence, dsa knowledge, core cs knowledge, current level,
   streak, created_at)
2. `practice_results` - results of practice sessions (aptitude, dsa, core cs, etc.)
   (user_id, type, topic, difficulty, total, correct, score, points, duration_sec,
   topic_performance jsonb, weak_topics text[], created_at)
3. `submissions` - DSA / LeetCode submissions synced via extension or manual
   (user_id, problem_id, problem_title, leetcode_url, language, result, code,
   time_complexity, space_complexity, ai_analysis jsonb, created_at)
4. `assessments` - pre-assessments and placement assessments
   (user_id, type, total, correct, score, evaluated_level, confidence,
   topic_performance jsonb, created_at)
5. `interviews` - mock interview results
   (user_id, round, total, correct, score, feedback jsonb, created_at)
6. `progress` - granular progress tracking per level/topic/question
   (user_id, level, topic, question_id, status, created_at, updated_at)
7. `chat_messages` - AI Coach chat history
   (user_id, role, content, created_at)
8. `recommendations` - cached AI/ML recommendations
   (user_id, type, content jsonb, created_at)

## Security
- RLS enabled on all tables.
- Owner-scoped CRUD policies (auth.uid() = user_id) for all tables except
  profiles which uses auth.uid() = id.
- profiles.user_id-style owner column not needed; profiles.id = auth.users.id.
*/

-- PROFILES
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  programming_language text NOT NULL DEFAULT 'Python',
  target_role text NOT NULL DEFAULT 'Software Engineer',
  self_declared_level text DEFAULT 'Beginner',
  evaluated_level text DEFAULT 'Beginner',
  assessment_score numeric DEFAULT 0,
  confidence numeric DEFAULT 0,
  knows_dsa text DEFAULT 'No',
  knows_core_cs text DEFAULT 'No',
  current_level integer DEFAULT 1,
  streak integer DEFAULT 0,
  last_activity_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE TO authenticated USING (auth.uid() = id);

-- PRACTICE_RESULTS
CREATE TABLE IF NOT EXISTS practice_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  topic text,
  difficulty text,
  total integer NOT NULL DEFAULT 0,
  correct integer NOT NULL DEFAULT 0,
  score numeric NOT NULL DEFAULT 0,
  points integer NOT NULL DEFAULT 0,
  duration_sec integer DEFAULT 0,
  topic_performance jsonb DEFAULT '{}',
  weak_topics text[] DEFAULT '{}',
  question_ids text[] DEFAULT '{}',
  answers jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE practice_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_practice" ON practice_results;
CREATE POLICY "select_own_practice" ON practice_results FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_practice" ON practice_results;
CREATE POLICY "insert_own_practice" ON practice_results FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_practice" ON practice_results;
CREATE POLICY "update_own_practice" ON practice_results FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_practice" ON practice_results;
CREATE POLICY "delete_own_practice" ON practice_results FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_practice_user ON practice_results(user_id);
CREATE INDEX IF NOT EXISTS idx_practice_type ON practice_results(type);

-- SUBMISSIONS
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id text NOT NULL,
  problem_title text NOT NULL,
  leetcode_url text,
  leetcode_number integer,
  language text,
  result text,
  code text,
  time_complexity text,
  space_complexity text,
  ai_analysis jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_submissions" ON submissions;
CREATE POLICY "select_own_submissions" ON submissions FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_submissions" ON submissions;
CREATE POLICY "insert_own_submissions" ON submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_submissions" ON submissions;
CREATE POLICY "update_own_submissions" ON submissions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_submissions" ON submissions;
CREATE POLICY "delete_own_submissions" ON submissions FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id);

-- ASSESSMENTS
CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  total integer NOT NULL DEFAULT 0,
  correct integer NOT NULL DEFAULT 0,
  score numeric NOT NULL DEFAULT 0,
  evaluated_level text,
  confidence numeric DEFAULT 0,
  topic_performance jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_assessments" ON assessments;
CREATE POLICY "select_own_assessments" ON assessments FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_assessments" ON assessments;
CREATE POLICY "insert_own_assessments" ON assessments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_assessments" ON assessments;
CREATE POLICY "update_own_assessments" ON assessments FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_assessments" ON assessments;
CREATE POLICY "delete_own_assessments" ON assessments FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_assessments_user ON assessments(user_id);

-- INTERVIEWS
CREATE TABLE IF NOT EXISTS interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  round integer NOT NULL DEFAULT 1,
  total integer NOT NULL DEFAULT 0,
  correct integer NOT NULL DEFAULT 0,
  score numeric NOT NULL DEFAULT 0,
  feedback jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_interviews" ON interviews;
CREATE POLICY "select_own_interviews" ON interviews FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_interviews" ON interviews;
CREATE POLICY "insert_own_interviews" ON interviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_interviews" ON interviews;
CREATE POLICY "update_own_interviews" ON interviews FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_interviews" ON interviews;
CREATE POLICY "delete_own_interviews" ON interviews FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_interviews_user ON interviews(user_id);

-- PROGRESS
CREATE TABLE IF NOT EXISTS progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  level integer DEFAULT 1,
  topic text,
  question_id text,
  status text NOT NULL DEFAULT 'not_started',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_progress" ON progress;
CREATE POLICY "select_own_progress" ON progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_progress" ON progress;
CREATE POLICY "insert_own_progress" ON progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "update_own_progress" ON progress;
CREATE POLICY "update_own_progress" ON progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_progress" ON progress;
CREATE POLICY "delete_own_progress" ON progress FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_question ON progress(question_id);

-- CHAT_MESSAGES
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_chat" ON chat_messages;
CREATE POLICY "select_own_chat" ON chat_messages FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_chat" ON chat_messages;
CREATE POLICY "insert_own_chat" ON chat_messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_chat" ON chat_messages;
CREATE POLICY "delete_own_chat" ON chat_messages FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_chat_user ON chat_messages(user_id);

-- RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_recs" ON recommendations;
CREATE POLICY "select_own_recs" ON recommendations FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "insert_own_recs" ON recommendations;
CREATE POLICY "insert_own_recs" ON recommendations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "delete_own_recs" ON recommendations;
CREATE POLICY "delete_own_recs" ON recommendations FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_recs_user ON recommendations(user_id);
