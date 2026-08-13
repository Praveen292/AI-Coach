import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { roadmap } from '../data/roadmap';
import { resources } from '../data/resources';
import { ArrowLeft, BookOpen, Target, CheckCircle2, Clock, Star } from 'lucide-react';

export default function LevelDetails() {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const levelNum = parseInt(levelId || '1');
  const level = roadmap.find(l => l.level === levelNum);

  if (!level) {
    return <div className="text-center py-12 text-slate-500">Level not found</div>;
  }

  const levelResources = resources.filter(r => r.level === levelNum);
  const isCurrentLevel = profile?.current_level === levelNum;

  // Determine practice type based on level category
  const practiceType = level.category === 'Aptitude' ? 'aptitude' :
    level.category === 'Programming' ? 'programming' :
    level.category === 'Problem Solving' ? 'problem_solving' :
    level.category === 'DSA' ? 'dsa' :
    level.category === 'Core CS' ? 'core' :
    level.category === 'System Design' ? 'system_design' :
    'assessment';

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate('/journey')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="w-4 h-4" /> Back to Journey
      </button>

      <div className="card p-6">
        <div className="flex items-start gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bold text-2xl flex-shrink-0 ${
            isCurrentLevel ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white' :
            levelNum < (profile?.current_level || 1) ? 'bg-green-100 text-green-700' :
            'bg-slate-100 text-slate-500'
          }`}>
            {level.level}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-slate-900">{level.title}</h1>
              {isCurrentLevel && <span className="badge bg-indigo-100 text-indigo-700">Current</span>}
            </div>
            <p className="text-slate-500">{level.description}</p>
          </div>
        </div>
      </div>

      {/* Topics */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-600" />
          Topics in this Level
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {level.topics.map((topic) => (
            <div key={topic} className="p-3 rounded-lg border border-slate-200 hover:border-indigo-200 transition-all">
              <p className="text-sm font-medium text-slate-700">{topic}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Practice button */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-2">Practice this Level</h3>
        <p className="text-sm text-slate-500 mb-4">Start practicing the topics in this level to improve your readiness score.</p>
        <div className="flex flex-wrap gap-3">
          {level.category === 'Aptitude' && (
            <button onClick={() => navigate('/practice/aptitude')} className="btn-primary">
              Practice Aptitude
            </button>
          )}
          {level.category === 'Programming' && (
            <button onClick={() => navigate('/practice/programming')} className="btn-primary">
              Practice Programming
            </button>
          )}
          {level.category === 'Problem Solving' && (
            <button onClick={() => navigate('/practice/problem_solving')} className="btn-primary">
              Practice Problem Solving
            </button>
          )}
          {level.category === 'DSA' && (
            <button onClick={() => navigate('/dsa')} className="btn-primary">
              Practice DSA
            </button>
          )}
          {level.category === 'Core CS' && (
            <button onClick={() => navigate('/core')} className="btn-primary">
              Practice Core CS
            </button>
          )}
          {level.category === 'System Design' && (
            <button onClick={() => navigate('/system-design')} className="btn-primary">
              Practice System Design
            </button>
          )}
          {level.category === 'Assessment' && (
            <button onClick={() => navigate('/assessments')} className="btn-primary">
              Take Assessment
            </button>
          )}
          <button onClick={() => navigate(`/resources/${level.category === 'Aptitude' ? 'Aptitude' : level.category === 'Programming' ? 'Programming' : level.category === 'DSA' ? 'DSA' : level.category === 'Core CS' ? 'Core CS' : level.category === 'System Design' ? 'System Design' : 'all'}`)} className="btn-secondary">
            View Resources
          </button>
        </div>
      </div>

      {/* Resources */}
      {levelResources.length > 0 && (
        <div className="card p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Recommended Resources
          </h3>
          <div className="space-y-3">
            {levelResources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{res.title}</p>
                  <p className="text-xs text-slate-500">{res.source} · {res.resourceType} · {res.estimatedTime}</p>
                </div>
                {res.isVerified && (
                  <span className="badge bg-green-100 text-green-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
