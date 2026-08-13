import { useNavigate } from 'react-router-dom';
import { resources } from '../data/resources';
import { ArrowLeft, ExternalLink, CheckCircle2, BookOpen, Code2 } from 'lucide-react';

export default function DsaResources() {
  const navigate = useNavigate();
  const dsaResources = resources.filter(r => r.category === 'DSA');

  // Group by topic
  const byTopic: Record<string, typeof dsaResources> = {};
  for (const res of dsaResources) {
    if (!byTopic[res.topic]) byTopic[res.topic] = [];
    byTopic[res.topic].push(res);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <button onClick={() => navigate('/dsa')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="w-4 h-4" /> Back to DSA Practice
      </button>

      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">DSA Resource Library</h1>
        <p className="text-slate-500 mt-1">{dsaResources.length} curated DSA resources — tutorials, cheat sheets, roadmaps, and problem lists</p>
      </div>

      {Object.entries(byTopic).map(([topic, resList]) => (
        <div key={topic} className="card p-6">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            {topic}
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {resList.map(res => (
              <div key={res.id} className="p-4 rounded-lg border border-slate-200 hover:border-indigo-200 transition-all">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-medium text-slate-900">{res.title}</p>
                  {res.isVerified && (
                    <span className="badge bg-green-100 text-green-700 flex items-center gap-1 flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 mb-2">{res.description}</p>
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                  <span>{res.source}</span>
                  <span>·</span>
                  <span>{res.resourceType}</span>
                  <span>·</span>
                  <span>{res.estimatedTime}</span>
                </div>
                <div className="flex gap-2">
                  <a href={res.url} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1.5">
                    Open <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => navigate('/dsa')}
                    className="btn-secondary text-sm py-1.5 px-3"
                  >
                    Practice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
