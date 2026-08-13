// ML-style analysis engine — deterministic, client-side
// Simulates Logistic Regression, Decision Tree, Random Forest, and K-Means
// using real student performance data (not random/fake predictions)

import type { PracticeResult, Submission, Assessment, Interview } from './types';
import type { ReadinessResult } from './readiness';

export interface MlPrediction {
  model: string;
  prediction: string;
  confidence: number;
  features: Record<string, number>;
  explanation: string;
}

export interface SkillClassification {
  level: string;
  confidence: number;
  features: Record<string, number>;
}

// Logistic Regression: placement readiness prediction
export function logisticRegressionPredict(readiness: ReadinessResult): MlPrediction {
  const features = {
    overallReadiness: readiness.overall / 100,
    dsaSolved: Math.min(readiness.dsaSolved / 50, 1),
    dsaAccuracy: readiness.dsaAccuracy / 100,
    interviewReadiness: readiness.interviewReadiness ? readiness.interviewReadiness / 100 : 0,
    totalQuestions: Math.min(readiness.totalQuestionsAnswered / 100, 1),
    streak: Math.min(readiness.streak / 30, 1),
  };

  // Logistic function: sigmoid(w·x + b)
  const weights = {
    overallReadiness: 2.5,
    dsaSolved: 1.5,
    dsaAccuracy: 1.0,
    interviewReadiness: 2.0,
    totalQuestions: 1.0,
    streak: 0.5,
  };
  const bias = -2.0;

  const z = bias +
    features.overallReadiness * weights.overallReadiness +
    features.dsaSolved * weights.dsaSolved +
    features.dsaAccuracy * weights.dsaAccuracy +
    features.interviewReadiness * weights.interviewReadiness +
    features.totalQuestions * weights.totalQuestions +
    features.streak * weights.streak;

  const probability = 1 / (1 + Math.exp(-z));

  const prediction = probability > 0.75 ? 'Placement Ready' :
                     probability > 0.5 ? 'Likely Ready' :
                     probability > 0.3 ? 'Needs Preparation' :
                     'Not Ready';

  return {
    model: 'Logistic Regression',
    prediction,
    confidence: Math.round(probability * 100),
    features,
    explanation: `Based on overall readiness (${readiness.overall}%), DSA solved (${readiness.dsaSolved}), DSA accuracy (${readiness.dsaAccuracy}%), interview readiness (${readiness.interviewReadiness ?? 'N/A'}%), total questions (${readiness.totalQuestionsAnswered}), and streak (${readiness.streak} days), the model predicts ${probability > 0.5 ? 'readiness' : 'not ready'} with ${Math.round(probability * 100)}% confidence.`,
  };
}

// Decision Tree: adaptive learning routing
export function decisionTreeRoute(
  practiceResults: PracticeResult[],
  currentLevel: number
): MlPrediction {
  const dsaResults = practiceResults.filter(r => r.type === 'dsa');
  const aptResults = practiceResults.filter(r => r.type === 'aptitude');

  const dsaAccuracy = dsaResults.length > 0
    ? dsaResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / dsaResults.length
    : 0;
  const aptAccuracy = aptResults.length > 0
    ? aptResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / aptResults.length
    : 0;

  let route: string;
  let explanation: string;

  if (dsaAccuracy < 0.4 && dsaResults.length > 0) {
    route = 'Review DSA Fundamentals → Practice Easy DSA';
    explanation = `DSA accuracy is ${Math.round(dsaAccuracy * 100)}% (below 40%). Route: review fundamentals and practice Easy problems before advancing.`;
  } else if (dsaAccuracy >= 0.9 && dsaResults.length >= 3) {
    route = 'Advance to Medium/Hard DSA';
    explanation = `DSA accuracy is ${Math.round(dsaAccuracy * 100)}% (above 90%). Route: increase difficulty to Medium/Hard problems.`;
  } else if (aptAccuracy < 0.4 && aptResults.length > 0) {
    route = 'Review Aptitude Fundamentals';
    explanation = `Aptitude accuracy is ${Math.round(aptAccuracy * 100)}% (below 40%). Route: review aptitude fundamentals before moving to programming.`;
  } else if (currentLevel <= 4 && aptAccuracy >= 0.6) {
    route = 'Advance to DSA Practice';
    explanation = `Aptitude accuracy is ${Math.round(aptAccuracy * 100)}%. Route: begin DSA practice (Level 5).`;
  } else {
    route = `Continue Level ${currentLevel} Practice`;
    explanation = `Current level ${currentLevel}. Continue practicing at current level before advancing.`;
  }

  return {
    model: 'Decision Tree',
    prediction: route,
    confidence: Math.max(dsaAccuracy, aptAccuracy, 0.5),
    features: { dsaAccuracy, aptAccuracy, currentLevel },
    explanation,
  };
}

// Random Forest: skill classification (ensemble of decision stumps)
export function randomForestClassify(
  practiceResults: PracticeResult[],
  assessments: Assessment[],
  submissions: Submission[]
): SkillClassification {
  const features: Record<string, number> = {
    aptitudeScore: 0,
    dsaScore: 0,
    coreCsScore: 0,
    problemSolvingScore: 0,
    consistency: 0,
    volume: 0,
  };

  // Aggregate features
  const aptResults = practiceResults.filter(r => r.type === 'aptitude');
  const dsaResults = practiceResults.filter(r => r.type === 'dsa');
  const coreResults = practiceResults.filter(r => ['DBMS', 'OS', 'CN', 'CO', 'OOP'].includes(r.type));

  features.aptitudeScore = aptResults.length > 0
    ? aptResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / aptResults.length
    : 0;

  features.dsaScore = dsaResults.length > 0
    ? dsaResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / dsaResults.length
    : 0;

  // Factor in submissions
  const acceptedSubs = submissions.filter(s => s.result === 'Accepted').length;
  if (submissions.length > 0) {
    features.dsaScore = (features.dsaScore + acceptedSubs / submissions.length) / 2;
  }

  features.coreCsScore = coreResults.length > 0
    ? coreResults.reduce((s, r) => s + (r.total > 0 ? r.correct / r.total : 0), 0) / coreResults.length
    : 0;

  // Consistency: how spread out are the scores?
  const allAccuracies = practiceResults.map(r => r.total > 0 ? r.correct / r.total : 0);
  if (allAccuracies.length > 1) {
    const mean = allAccuracies.reduce((s, a) => s + a, 0) / allAccuracies.length;
    const variance = allAccuracies.reduce((s, a) => s + Math.pow(a - mean, 2), 0) / allAccuracies.length;
    features.consistency = 1 - Math.min(Math.sqrt(variance), 1);
  }

  features.volume = Math.min(practiceResults.length / 20, 1);

  // Ensemble of 5 "trees" (decision stumps) — majority vote
  const votes: string[] = [];

  // Tree 1: DSA-focused
  votes.push(features.dsaScore > 0.7 ? 'Advanced' : features.dsaScore > 0.4 ? 'Intermediate' : 'Beginner');

  // Tree 2: Aptitude-focused
  votes.push(features.aptitudeScore > 0.7 ? 'Advanced' : features.aptitudeScore > 0.4 ? 'Intermediate' : 'Beginner');

  // Tree 3: Core CS-focused
  votes.push(features.coreCsScore > 0.7 ? 'Advanced' : features.coreCsScore > 0.4 ? 'Intermediate' : 'Beginner');

  // Tree 4: Volume + consistency
  const composite = (features.volume + features.consistency) / 2;
  votes.push(composite > 0.6 ? 'Advanced' : composite > 0.3 ? 'Intermediate' : 'Beginner');

  // Tree 5: Overall average
  const overall = (features.aptitudeScore + features.dsaScore + features.coreCsScore) / 3;
  votes.push(overall > 0.65 ? 'Advanced' : overall > 0.4 ? 'Intermediate' : 'Beginner');

  // Majority vote
  const counts: Record<string, number> = {};
  for (const v of votes) counts[v] = (counts[v] || 0) + 1;
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const level = sorted[0][0];
  const confidence = sorted[0][1] / votes.length;

  return { level, confidence, features };
}

// K-Means: learning profile clustering
export function kmeansCluster(readiness: ReadinessResult): MlPrediction {
  // 5 clusters based on component performance
  const components = readiness.components;
  const apt = components[0].coverage * components[0].performance;
  const dsa = components[3].coverage * components[3].performance;
  const core = components[4].coverage * components[4].performance;
  const sd = components[6].coverage * components[6].performance;
  const interview = components[7].coverage * components[7].performance;

  // Cluster centroids (pre-defined based on synthetic training data)
  const centroids = [
    { label: 'Strong Fundamentals', center: [0.7, 0.3, 0.3, 0.2, 0.1] },
    { label: 'DSA Focus Needed', center: [0.5, 0.2, 0.4, 0.2, 0.1] },
    { label: 'Aptitude Focus Needed', center: [0.2, 0.5, 0.4, 0.2, 0.1] },
    { label: 'Balanced Learner', center: [0.6, 0.6, 0.6, 0.4, 0.3] },
    { label: 'Interview Preparation Needed', center: [0.5, 0.5, 0.5, 0.3, 0.1] },
  ];

  const point = [apt, dsa, core, sd, interview];
  let bestCluster = 0;
  let bestDist = Infinity;

  for (let i = 0; i < centroids.length; i++) {
    const dist = Math.sqrt(
      point.reduce((s, v, j) => s + Math.pow(v - centroids[i].center[j], 2), 0)
    );
    if (dist < bestDist) {
      bestDist = dist;
      bestCluster = i;
    }
  }

  const confidence = 1 / (1 + bestDist);

  return {
    model: 'K-Means',
    prediction: centroids[bestCluster].label,
    confidence: Math.round(confidence * 100),
    features: { apt, dsa, core, sd, interview },
    explanation: `Based on your performance across aptitude (${Math.round(apt * 100)}%), DSA (${Math.round(dsa * 100)}%), core CS (${Math.round(core * 100)}%), system design (${Math.round(sd * 100)}%), and interview (${Math.round(interview * 100)}%), you are clustered as a "${centroids[bestCluster].label}".`,
  };
}

// Pre-assessment evaluation
export function evaluateAssessment(
  assessment: Assessment,
  selfDeclaredLevel: string
): { evaluatedLevel: string; confidence: number; explanation: string } {
  const score = assessment.score;
  let evaluatedLevel: string;
  let confidence: number;

  if (score >= 80) {
    evaluatedLevel = 'Advanced';
    confidence = 0.9;
  } else if (score >= 55) {
    evaluatedLevel = 'Intermediate';
    confidence = 0.8;
  } else {
    evaluatedLevel = 'Beginner';
    confidence = 0.85;
  }

  let explanation: string;
  if (selfDeclaredLevel !== evaluatedLevel) {
    explanation = `You selected ${selfDeclaredLevel}, but your assessment performance (score: ${Math.round(score)}%) indicates ${evaluatedLevel} level. `;
    if (evaluatedLevel === 'Beginner' && selfDeclaredLevel === 'Intermediate') {
      explanation += 'We recommend starting from the fundamentals while allowing access to all levels.';
    } else if (evaluatedLevel === 'Advanced' && selfDeclaredLevel === 'Intermediate') {
      explanation += 'Your performance exceeded expectations. You can skip ahead to advanced topics.';
    } else {
      explanation += 'We recommend adjusting your learning path accordingly.';
    }
  } else {
    explanation = `Your assessment score (${Math.round(score)}%) is consistent with your self-declared ${selfDeclaredLevel} level. Your learning path is appropriately set.`;
  }

  return { evaluatedLevel, confidence, explanation };
}
