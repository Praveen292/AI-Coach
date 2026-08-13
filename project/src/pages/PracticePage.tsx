import { useParams } from 'react-router-dom';
import PracticeEngine from '../components/PracticeEngine';

export default function PracticePage() {
  const { type } = useParams();
  const validTypes = ['aptitude', 'programming', 'problem_solving', 'DBMS', 'OS', 'CN', 'CO', 'OOP', 'system_design'];
  const practiceType = validTypes.includes(type || '') ? type as any : 'aptitude';

  const titles: Record<string, string> = {
    aptitude: 'Aptitude Practice',
    programming: 'Programming Practice',
    problem_solving: 'Problem Solving Practice',
    DBMS: 'DBMS Practice',
    OS: 'Operating Systems Practice',
    CN: 'Computer Networks Practice',
    CO: 'Computer Organization Practice',
    OOP: 'OOP Practice',
    system_design: 'System Design Practice',
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">{titles[practiceType] || 'Practice'}</h1>
        <p className="text-slate-500 mt-1">Select your configuration and start practicing</p>
      </div>
      <PracticeEngine config={{ type: practiceType, count: 10, difficulty: 'All' }} />
    </div>
  );
}
