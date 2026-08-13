import type { PracticeResult, Submission } from './types';
import { dsaProblems, type DsaProblem } from '../data/dsaProblems';

export interface Recommendation {
  type: 'practice' | 'resource' | 'dsa' | 'review';
  title: string;
  description: string;
  action: string;
  topic?: string;
  difficulty?: string;
  problemId?: string;
  resourceId?: string;
  reason: string;
}

export function generateRecommendations(
  practiceResults: PracticeResult[],
  submissions: Submission[],
  currentLevel: number,
  programmingLanguage: string
): Recommendation[] {
  const recs: Recommendation[] = [];

  // 1. Topic-wise performance analysis for DSA
  const dsaTopicStats: Record<string, { correct: number; total: number; attempted: number }> = {};
  for (const r of practiceResults.filter(r => r.type === 'dsa')) {
    if (r.topic_performance) {
      for (const [topic, stats] of Object.entries(r.topic_performance)) {
        if (!dsaTopicStats[topic]) dsaTopicStats[topic] = { correct: 0, total: 0, attempted: 0 };
        dsaTopicStats[topic].correct += stats.correct;
        dsaTopicStats[topic].total += stats.total;
        dsaTopicStats[topic].attempted += 1;
      }
    }
  }

  // Also factor in submission results
  const submissionTopics: Record<string, { accepted: number; total: number }> = {};
  for (const s of submissions) {
    const problem = dsaProblems.find(p => p.id === s.problem_id);
    if (problem) {
      if (!submissionTopics[problem.topic]) submissionTopics[problem.topic] = { accepted: 0, total: 0 };
      submissionTopics[problem.topic].total += 1;
      if (s.result === 'Accepted') submissionTopics[problem.topic].accepted += 1;
    }
  }

  // Find weakest DSA topic
  const dsaTopicPerformance: Array<{ topic: string; accuracy: number; total: number }> = [];
  for (const [topic, stats] of Object.entries(dsaTopicStats)) {
    const accuracy = stats.total > 0 ? stats.correct / stats.total : 0;
    dsaTopicPerformance.push({ topic, accuracy, total: stats.total });
  }
  for (const [topic, stats] of Object.entries(submissionTopics)) {
    const accuracy = stats.total > 0 ? stats.accepted / stats.total : 0;
    const existing = dsaTopicPerformance.find(d => d.topic === topic);
    if (existing) {
      existing.accuracy = (existing.accuracy + accuracy) / 2;
      existing.total += stats.total;
    } else {
      dsaTopicPerformance.push({ topic, accuracy, total: stats.total });
    }
  }

  // Sort by accuracy ascending (weakest first)
  dsaTopicPerformance.sort((a, b) => a.accuracy - b.accuracy);

  // Generate DSA recommendation for weakest topic
  if (dsaTopicPerformance.length > 0) {
    const weakest = dsaTopicPerformance[0];
    if (weakest.accuracy < 0.6) {
      const easyProblem = dsaProblems.find(
        p => p.topic === weakest.topic && p.difficulty === 'Easy' && !submissions.some(s => s.problem_id === p.id && s.result === 'Accepted')
      );
      recs.push({
        type: 'dsa',
        title: `Practice ${weakest.topic} (Easy)`,
        description: `Your ${weakest.topic} accuracy is ${Math.round(weakest.accuracy * 100)}% across ${weakest.total} attempts. Start with Easy problems to build fundamentals.`,
        action: 'Start Practice',
        topic: weakest.topic,
        difficulty: 'Easy',
        problemId: easyProblem?.id,
        reason: `Your ${weakest.topic} accuracy is ${Math.round(weakest.accuracy * 100)}% over ${weakest.total} attempts, which is below the 60% mastery threshold.`,
      });
    }
  }

  // 2. Adaptive difficulty recommendation
  const recentDsaResults = practiceResults
    .filter(r => r.type === 'dsa')
    .slice(-5);
  if (recentDsaResults.length >= 3) {
    const recentAccuracy = recentDsaResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / recentDsaResults.length;
    if (recentAccuracy >= 0.9) {
      recs.push({
        type: 'practice',
        title: 'Increase DSA Difficulty',
        description: `You're scoring ${Math.round(recentAccuracy * 100)}% on recent DSA practice. It's time to challenge yourself with harder problems.`,
        action: 'Practice Medium DSA',
        topic: 'Mixed',
        difficulty: 'Medium',
        reason: `Your recent DSA accuracy is ${Math.round(recentAccuracy * 100)}% across ${recentDsaResults.length} sessions — above the 90% threshold for difficulty advancement.`,
      });
    } else if (recentAccuracy < 0.4) {
      recs.push({
        type: 'practice',
        title: 'Review Fundamentals',
        description: `Your recent DSA accuracy is ${Math.round(recentAccuracy * 100)}%. Focus on Easy problems and review core concepts before moving up.`,
        action: 'Practice Easy DSA',
        topic: 'Mixed',
        difficulty: 'Easy',
        reason: `Your recent DSA accuracy is ${Math.round(recentAccuracy * 100)}% — below 40%, indicating fundamentals need reinforcement.`,
      });
    }
  }

  // 3. Aptitude weakness
  const aptResults = practiceResults.filter(r => r.type === 'aptitude');
  const aptTopicStats: Record<string, { correct: number; total: number }> = {};
  for (const r of aptResults) {
    if (r.topic_performance) {
      for (const [topic, stats] of Object.entries(r.topic_performance)) {
        if (!aptTopicStats[topic]) aptTopicStats[topic] = { correct: 0, total: 0 };
        aptTopicStats[topic].correct += stats.correct;
        aptTopicStats[topic].total += stats.total;
      }
    }
  }
  const aptWeakTopics = Object.entries(aptTopicStats)
    .map(([topic, stats]) => ({ topic, accuracy: stats.total > 0 ? stats.correct / stats.total : 0, total: stats.total }))
    .filter(t => t.total >= 3 && t.accuracy < 0.6)
    .sort((a, b) => a.accuracy - b.accuracy);

  if (aptWeakTopics.length > 0) {
    recs.push({
      type: 'practice',
      title: `Practice ${aptWeakTopics[0].topic}`,
      description: `Your ${aptWeakTopics[0].topic} accuracy is ${Math.round(aptWeakTopics[0].accuracy * 100)}%. Review the concepts and practice more problems.`,
      action: 'Practice Aptitude',
      topic: aptWeakTopics[0].topic,
      reason: `Your ${aptWeakTopics[0].topic} accuracy is ${Math.round(aptWeakTopics[0].accuracy * 100)}% over ${aptWeakTopics[0].total} attempts.`,
    });
  }

  // 4. Level-based recommendation
  if (recs.length === 0 && currentLevel <= 10) {
    const levelTopics: Record<number, { type: string; topic: string }> = {
      1: { type: 'aptitude', topic: 'Percentages' },
      2: { type: 'aptitude', topic: 'Logical Reasoning' },
      3: { type: 'programming', topic: 'Basics' },
      4: { type: 'problem_solving', topic: 'Patterns' },
      5: { type: 'dsa', topic: 'Arrays' },
      6: { type: 'dsa', topic: 'Trees' },
      7: { type: 'DBMS', topic: 'Transactions' },
      8: { type: 'CN', topic: 'OSI Model' },
      9: { type: 'system_design', topic: 'Scalability' },
      10: { type: 'assessment', topic: 'Mixed' },
    };
    const rec = levelTopics[currentLevel];
    if (rec) {
      recs.push({
        type: 'practice',
        title: `Start Level ${currentLevel}: ${rec.topic}`,
        description: `Begin your ${rec.type} practice for Level ${currentLevel}. This is the recommended next step in your learning journey.`,
        action: 'Start Practice',
        topic: rec.topic,
        reason: `You're currently at Level ${currentLevel} with no recent activity in this area.`,
      });
    }
  }

  return recs.slice(0, 5);
}

export function getDailyRecommendation(
  practiceResults: PracticeResult[],
  submissions: Submission[]
): DsaProblem | null {
  // Find a problem not yet solved
  const solvedIds = new Set(submissions.filter(s => s.result === 'Accepted').map(s => s.problem_id));
  const unsolved = dsaProblems.filter(p => !solvedIds.has(p.id) && p.isActive);
  if (unsolved.length === 0) return dsaProblems[0];

  // Pick based on day of year for deterministic daily rotation
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return unsolved[dayOfYear % unsolved.length];
}
