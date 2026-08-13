import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resources } from '../data/resources';
import { Search, ExternalLink, CheckCircle2, BookOpen } from 'lucide-react';

export default function ResourceLibrary() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const categories = ['all', 'Aptitude', 'Programming', 'DSA', 'Core CS', 'System Design'];

  const filtered = useMemo(() => {
    let result = resources;
    if (category && category !== 'all') {
      result = result.filter(r => r.category === category);
    }
    if (search) {
      result = result.filter(r =>
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.description.toLowerCase().includes(search.toLowerCase()) ||
        r.topic.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (typeFilter !== 'All') {
      result = result.filter(r => r.resourceType === typeFilter);
    }
    return result;
  }, [category, search, typeFilter]);

  const resourceTypes = ['All', 'Tutorial', 'Cheat Sheet', 'Documentation', 'Video', 'Article', 'Interview Guide', 'Problem List', 'Practice Sheet', 'Roadmap'];

  const categoryLabel = category && category !== 'all' ? category : 'All Resources';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">{categoryLabel} Library</h1>
        <p className="text-slate-500 mt-1">{filtered.length} curated resources with verified URLs</p>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => navigate(`/resources/${cat === 'all' ? 'all' : cat.replace(' ', '%20')}`)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              (category || 'all') === cat || (category === 'Core%20CS' && cat === 'Core CS')
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat === 'all' ? 'All' : cat}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-48 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field w-auto">
            {resourceTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Resource list */}
      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 card p-12 text-center text-slate-400">No resources found</div>
        ) : (
          filtered.map(res => (
            <div key={res.id} className="card p-5 hover:border-indigo-200 transition-all">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-semibold text-slate-900">{res.title}</p>
                {res.isVerified && (
                  <span className="badge bg-green-100 text-green-700 flex items-center gap-1 flex-shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 mb-2">{res.description}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-3">
                <span className="badge bg-slate-100 text-slate-600">{res.category}</span>
                <span>{res.source}</span>
                <span>·</span>
                <span>{res.resourceType}</span>
                <span>·</span>
                <span>{res.estimatedTime}</span>
              </div>
              <a href={res.url} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1.5 w-fit">
                Open Resource <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
