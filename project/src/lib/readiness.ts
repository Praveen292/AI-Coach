import type { PracticeResult, Submission, Assessment, Interview } from './types';

export interface ReadinessComponent {
  name: string;
  weight: number;
  coverage: number;
  performance: number;
  contribution: number;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Not Assessed';
}

export interface ReadinessResult {
  overall: number;
  components: ReadinessComponent[];
  interviewReadiness: number | null;
  dsaSolved: number;
  dsaAccuracy: number;
  totalQuestionsAnswered: number;
  streak: number;
  learningProfile: string;
  profileConfidence: number;
}

const WEIGHTS = {
  aptitude: 15,
  programming: 10,
  problemSolving: 10,
  dsa: 20,
  coreCS: 15,
  advancedCore: 10,
  systemDesign: 10,
  interview: 10,
};

const MIN_QUESTIONS = {
  aptitude: 20,
  programming: 10,
  problemSolving: 10,
  dsa: 30,
  coreCS: 30,
  advancedCore: 20,
  systemDesign: 10,
};

const DIFFICULTY_WEIGHTS: Record<string, number> = {
  Easy: 1,
  Medium: 1.5,
  Hard: 2,
};

const RECENT_WEIGHT = 0.7;
const HISTORICAL_WEIGHT = 0.3;

export function calculateReadiness(
  practiceResults: PracticeResult[],
  submissions: Submission[],
  assessments: Assessment[],
  interviews: Interview[],
  streak: number
): ReadinessResult {
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  // Helper: split results into recent and historical
  function splitByTime<T extends { created_at: string }>(items: T[]): [T[], T[]] {
    const recent: T[] = [];
    const historical: T[] = [];
    for (const item of items) {
      const ts = new Date(item.created_at).getTime();
      if (ts >= thirtyDaysAgo) recent.push(item);
      else historical.push(item);
    }
    return [recent, historical];
  }

  // Helper: compute weighted accuracy from practice results
  function weightedAccuracy(results: PracticeResult[]): { accuracy: number; total: number } {
    if (results.length === 0) return { accuracy: 0, total: 0 };
    let totalQ = 0;
    let correctQ = 0;
    for (const r of results) {
      const dw = DIFFICULTY_WEIGHTS[r.difficulty || 'Easy'] || 1;
      totalQ += r.total * dw;
      correctQ += r.correct * dw;
    }
    return { accuracy: totalQ > 0 ? correctQ / totalQ : 0, total: results.reduce((s, r) => s + r.total, 0) };
  }

  // Helper: confidence factor
  function confidence(attempted: number, required: number): number {
    return Math.min(attempted / required, 1);
  }

  // APTITUDE
  const aptitudeResults = practiceResults.filter(r => r.type === 'aptitude');
  const [aptRecent, aptHistorical] = splitByTime(aptitudeResults);
  const aptRecentStats = weightedAccuracy(aptRecent);
  const aptHistStats = weightedAccuracy(aptHistorical);
  let aptPerformance = 0;
  if (aptRecentStats.total > 0 || aptHistStats.total > 0) {
    const r = aptRecentStats.total > 0 ? aptRecentStats.accuracy : aptHistStats.accuracy;
    const h = aptHistStats.total > 0 ? aptHistStats.accuracy : aptRecentStats.accuracy;
    aptPerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const aptTotalQ = aptitudeResults.reduce((s, r) => s + r.total, 0);
  const aptCoverage = confidence(aptTotalQ, MIN_QUESTIONS.aptitude);
  const aptContribution = WEIGHTS.aptitude * aptCoverage * aptPerformance;

  // PROGRAMMING (practice type = 'programming')
  const progResults = practiceResults.filter(r => r.type === 'programming');
  const [progRecent, progHistorical] = splitByTime(progResults);
  const progRecentStats = weightedAccuracy(progRecent);
  const progHistStats = weightedAccuracy(progHistorical);
  let progPerformance = 0;
  if (progRecentStats.total > 0 || progHistStats.total > 0) {
    const r = progRecentStats.total > 0 ? progRecentStats.accuracy : progHistStats.accuracy;
    const h = progHistStats.total > 0 ? progHistStats.accuracy : progRecentStats.accuracy;
    progPerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const progTotalQ = progResults.reduce((s, r) => s + r.total, 0);
  const progCoverage = confidence(progTotalQ, MIN_QUESTIONS.programming);
  const progContribution = WEIGHTS.programming * progCoverage * progPerformance;

  // PROBLEM SOLVING
  const psResults = practiceResults.filter(r => r.type === 'problem_solving');
  const [psRecent, psHistorical] = splitByTime(psResults);
  const psRecentStats = weightedAccuracy(psRecent);
  const psHistStats = weightedAccuracy(psHistorical);
  let psPerformance = 0;
  if (psRecentStats.total > 0 || psHistStats.total > 0) {
    const r = psRecentStats.total > 0 ? psRecentStats.accuracy : psHistStats.accuracy;
    const h = psHistStats.total > 0 ? psHistStats.accuracy : psRecentStats.accuracy;
    psPerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const psTotalQ = psResults.reduce((s, r) => s + r.total, 0);
  const psCoverage = confidence(psTotalQ, MIN_QUESTIONS.problemSolving);
  const psContribution = WEIGHTS.problemSolving * psCoverage * psPerformance;

  // DSA (from submissions + DSA practice results)
  const dsaSubmissions = submissions.filter(s => s.result === 'Accepted');
  const dsaSolved = new Set(dsaSubmissions.map(s => s.problem_id)).size;
  const dsaPracticeResults = practiceResults.filter(r => r.type === 'dsa');
  const [dsaRecent, dsaHistorical] = splitByTime(dsaPracticeResults);
  const dsaRecentStats = weightedAccuracy(dsaRecent);
  const dsaHistStats = weightedAccuracy(dsaHistorical);
  let dsaPracticePerf = 0;
  if (dsaRecentStats.total > 0 || dsaHistStats.total > 0) {
    const r = dsaRecentStats.total > 0 ? dsaRecentStats.accuracy : dsaHistStats.accuracy;
    const h = dsaHistStats.total > 0 ? dsaHistStats.accuracy : dsaRecentStats.accuracy;
    dsaPracticePerf = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  // Submission-based performance: accepted / total submissions
  const totalSubmissions = submissions.length;
  const submissionAccuracy = totalSubmissions > 0 ? dsaSubmissions.length / totalSubmissions : 0;
  // Blend practice and submission performance
  let dsaPerformance = 0;
  if (dsaPracticeResults.length > 0 && totalSubmissions > 0) {
    dsaPerformance = 0.5 * dsaPracticePerf + 0.5 * submissionAccuracy;
  } else if (dsaPracticeResults.length > 0) {
    dsaPerformance = dsaPracticePerf;
  } else if (totalSubmissions > 0) {
    dsaPerformance = submissionAccuracy;
  }
  const dsaTotalAttempted = dsaSolved + dsaPracticeResults.reduce((s, r) => s + r.total, 0);
  const dsaCoverage = confidence(dsaTotalAttempted, MIN_QUESTIONS.dsa);
  const dsaContribution = WEIGHTS.dsa * dsaCoverage * dsaPerformance;
  const dsaAccuracy = totalSubmissions > 0 ? dsaSubmissions.length / totalSubmissions : (dsaPracticeResults.length > 0 ? dsaPracticePerf : 0);

  // CORE CS (DBMS + OS)
  const dbmsResults = practiceResults.filter(r => r.type === 'DBMS');
  const osResults = practiceResults.filter(r => r.type === 'OS');
  const coreResults = [...dbmsResults, ...osResults];
  const [coreRecent, coreHistorical] = splitByTime(coreResults);
  const coreRecentStats = weightedAccuracy(coreRecent);
  const coreHistStats = weightedAccuracy(coreHistorical);
  let corePerformance = 0;
  if (coreRecentStats.total > 0 || coreHistStats.total > 0) {
    const r = coreRecentStats.total > 0 ? coreRecentStats.accuracy : coreHistStats.accuracy;
    const h = coreHistStats.total > 0 ? coreHistStats.accuracy : coreRecentStats.accuracy;
    corePerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const coreTotalQ = coreResults.reduce((s, r) => s + r.total, 0);
  const coreCoverage = confidence(coreTotalQ, MIN_QUESTIONS.coreCS);
  const coreContribution = WEIGHTS.coreCS * coreCoverage * corePerformance;

  // ADVANCED CORE (CN + CO + OOP)
  const cnResults = practiceResults.filter(r => r.type === 'CN');
  const coResults = practiceResults.filter(r => r.type === 'CO');
  const oopResults = practiceResults.filter(r => r.type === 'OOP');
  const advCoreResults = [...cnResults, ...coResults, ...oopResults];
  const [advRecent, advHistorical] = splitByTime(advCoreResults);
  const advRecentStats = weightedAccuracy(advRecent);
  const advHistStats = weightedAccuracy(advHistorical);
  let advCorePerformance = 0;
  if (advRecentStats.total > 0 || advHistStats.total > 0) {
    const r = advRecentStats.total > 0 ? advRecentStats.accuracy : advHistStats.accuracy;
    const h = advHistStats.total > 0 ? advHistStats.accuracy : advRecentStats.accuracy;
    advCorePerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const advCoreTotalQ = advCoreResults.reduce((s, r) => s + r.total, 0);
  const advCoreCoverage = confidence(advCoreTotalQ, MIN_QUESTIONS.advancedCore);
  const advCoreContribution = WEIGHTS.advancedCore * advCoreCoverage * advCorePerformance;

  // SYSTEM DESIGN
  const sdResults = practiceResults.filter(r => r.type === 'system_design');
  const [sdRecent, sdHistorical] = splitByTime(sdResults);
  const sdRecentStats = weightedAccuracy(sdRecent);
  const sdHistStats = weightedAccuracy(sdHistorical);
  let sdPerformance = 0;
  if (sdRecentStats.total > 0 || sdHistStats.total > 0) {
    const r = sdRecentStats.total > 0 ? sdRecentStats.accuracy : sdHistStats.accuracy;
    const h = sdHistStats.total > 0 ? sdHistStats.accuracy : sdRecentStats.accuracy;
    sdPerformance = RECENT_WEIGHT * r + HISTORICAL_WEIGHT * h;
  }
  const sdTotalQ = sdResults.reduce((s, r) => s + r.total, 0);
  const sdCoverage = confidence(sdTotalQ, MIN_QUESTIONS.systemDesign);
  const sdContribution = WEIGHTS.systemDesign * sdCoverage * sdPerformance;

  // INTERVIEW
  let interviewReadiness: number | null = null;
  let interviewContribution = 0;
  if (interviews.length === 0) {
    interviewReadiness = null;
    interviewContribution = 0;
  } else {
    const [intRecent, intHistorical] = splitByTime(interviews);
    const recentAvg = intRecent.length > 0 ? intRecent.reduce((s, i) => s + i.score, 0) / intRecent.length : 0;
    const histAvg = intHistorical.length > 0 ? intHistorical.reduce((s, i) => s + i.score, 0) / intHistorical.length : 0;
    if (intRecent.length > 0 && intHistorical.length > 0) {
      interviewReadiness = RECENT_WEIGHT * recentAvg + HISTORICAL_WEIGHT * histAvg;
    } else if (intRecent.length > 0) {
      interviewReadiness = recentAvg;
    } else {
      interviewReadiness = histAvg;
    }
    const intCoverage = confidence(interviews.length, 3);
    interviewContribution = WEIGHTS.interview * intCoverage * (interviewReadiness / 100);
  }

  // Overall
  const overall = Math.round(
    (aptContribution + progContribution + psContribution + dsaContribution +
     coreContribution + advCoreContribution + sdContribution + interviewContribution) * 100
  );

  // Status helper
  function statusFor(coverage: number, performance: number, hasData: boolean): ReadinessComponent['status'] {
    if (!hasData) return 'Not Started';
    if (coverage >= 0.8 && performance >= 0.7) return 'Completed';
    if (coverage > 0) return 'In Progress';
    return 'Not Started';
  }

  const components: ReadinessComponent[] = [
    { name: 'Aptitude', weight: WEIGHTS.aptitude, coverage: aptCoverage, performance: aptPerformance, contribution: aptContribution, status: statusFor(aptCoverage, aptPerformance, aptitudeResults.length > 0) },
    { name: 'Programming', weight: WEIGHTS.programming, coverage: progCoverage, performance: progPerformance, contribution: progContribution, status: statusFor(progCoverage, progPerformance, progResults.length > 0) },
    { name: 'Problem Solving', weight: WEIGHTS.problemSolving, coverage: psCoverage, performance: psPerformance, contribution: psContribution, status: statusFor(psCoverage, psPerformance, psResults.length > 0) },
    { name: 'DSA', weight: WEIGHTS.dsa, coverage: dsaCoverage, performance: dsaPerformance, contribution: dsaContribution, status: statusFor(dsaCoverage, dsaPerformance, dsaTotalAttempted > 0) },
    { name: 'Core CS', weight: WEIGHTS.coreCS, coverage: coreCoverage, performance: corePerformance, contribution: coreContribution, status: statusFor(coreCoverage, corePerformance, coreResults.length > 0) },
    { name: 'Advanced Core', weight: WEIGHTS.advancedCore, coverage: advCoreCoverage, performance: advCorePerformance, contribution: advCoreContribution, status: statusFor(advCoreCoverage, advCorePerformance, advCoreResults.length > 0) },
    { name: 'System Design', weight: WEIGHTS.systemDesign, coverage: sdCoverage, performance: sdPerformance, contribution: sdContribution, status: statusFor(sdCoverage, sdPerformance, sdResults.length > 0) },
    { name: 'Interview', weight: WEIGHTS.interview, coverage: interviews.length > 0 ? confidence(interviews.length, 3) : 0, performance: interviewReadiness !== null ? interviewReadiness / 100 : 0, contribution: interviewContribution, status: interviews.length === 0 ? 'Not Assessed' : (confidence(interviews.length, 3) >= 0.8 ? 'Completed' : 'In Progress') },
  ];

  // Learning profile clustering (K-Means style — deterministic)
  const learningProfile = classifyProfile(components);
  const profileConfidence = Math.min(
    (aptTotalQ + progTotalQ + psTotalQ + dsaTotalAttempted + coreTotalQ + advCoreTotalQ + sdTotalQ) / 100,
    1
  );

  const totalQuestionsAnswered = aptTotalQ + progTotalQ + psTotalQ + dsaTotalAttempted + coreTotalQ + advCoreTotalQ + sdTotalQ;

  return {
    overall,
    components,
    interviewReadiness: interviewReadiness !== null ? Math.round(interviewReadiness) : null,
    dsaSolved,
    dsaAccuracy: Math.round(dsaAccuracy * 100),
    totalQuestionsAnswered,
    streak,
    learningProfile,
    profileConfidence,
  };
}

function classifyProfile(components: ReadinessComponent[]): string {
  const apt = components[0];
  const dsa = components[3];
  const core = components[4];
  const interview = components[7];

  const aptScore = apt.coverage * apt.performance;
  const dsaScore = dsa.coverage * dsa.performance;
  const coreScore = core.coverage * core.performance;
  const intScore = interview.coverage * interview.performance;

  if (aptScore < 0.3 && dsaScore < 0.3 && coreScore < 0.3) {
    return 'Strong Fundamentals';
  }
  if (dsaScore < 0.3 && aptScore > 0.5) {
    return 'DSA Focus Needed';
  }
  if (aptScore < 0.3 && dsaScore > 0.5) {
    return 'Aptitude Focus Needed';
  }
  if (intScore < 0.3 && (dsaScore > 0.4 || coreScore > 0.4)) {
    return 'Interview Preparation Needed';
  }
  if (aptScore > 0.5 && dsaScore > 0.5 && coreScore > 0.5) {
    return 'Balanced Learner';
  }
  return 'Developing Learner';
}

// Readiness validation
export function validateReadiness(result: ReadinessResult, currentLevel: number): string[] {
  const issues: string[] = [];
  if (result.overall > 90 && result.totalQuestionsAnswered < 50) {
    issues.push('Overall readiness is high but total questions answered is low — possible data inconsistency.');
  }
  if (result.interviewReadiness !== null && result.interviewReadiness > 80) {
    // This is fine if interviews exist
  }
  if (result.dsaSolved > 0 && result.overall < 5) {
    issues.push('DSA problems solved but overall readiness is very low — check coverage calculation.');
  }
  return issues;
}
