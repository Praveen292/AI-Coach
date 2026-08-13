import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { roadmap } from '../data/roadmap';
import { CheckCircle2, Circle, Clock, ArrowRight, Lock, Star } from 'lucide-react';

export default function LearningJourney() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const currentLevel = profile?.current_level || 1;

  function getStatus(level: number): 'current' | 'completed' | 'recommended' | 'not-started' {
    if (level < currentLevel) return 'completed';
    if (level === currentLevel) return 'current';
    if (level === currentLevel + 1) return 'recommended';
    return 'not-started';
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Learning Journey</h1>
        <p className="text-slate-500 mt-1">Your 10-level placement preparation roadmap — all levels are accessible</p>
      </div>

      {/* Progress bar */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-700">Overall Progress</span>
          <span className="text-sm font-bold text-indigo-600">{currentLevel} / 10</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
            style={{ width: `${(currentLevel / 10) * 100}%` }}
          />
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {roadmap.map((level) => {
          const status = getStatus(level.level);
          return (
            <div
              key={level.level}
              onClick={() => navigate(`/level/${level.level}`)}
              className="card p-5 cursor-pointer hover:border-indigo-200 transition-all duration-200 group"
            >
              <div className="flex items-start gap-4">
                {/* Level number */}
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                    status === 'completed' ? 'bg-green-100 text-green-700' :
                    status === 'current' ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white' :
                    status === 'recommended' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {level.level}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-900">{level.title}</h3>
                    {status === 'current' && (
                      <span className="badge bg-indigo-100 text-indigo-700">Current</span>
                    )}
                    {status === 'completed' && (
                      <span className="badge bg-green-100 text-green-700">Completed</span>
                    )}
                    {status === 'recommended' && (
                      <span className="badge bg-amber-100 text-amber-700">Recommended</span>
                    )}
                    {status === 'not-started' && (
                      <span className="badge bg-slate-100 text-slate-500">Not Started</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 mb-3">{level.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {level.topics.slice(0, 5).map((topic) => (
                      <span key={topic} className="text-xs px-2 py-1 bg-slate-50 text-slate-600 rounded-md border border-slate-200">
                        {topic}
                      </span>
                    ))}
                    {level.topics.length > 5 && (
                      <span className="text-xs px-2 py-1 text-slate-400">+{level.topics.length - 5} more</span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors flex-shrink-0 mt-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
