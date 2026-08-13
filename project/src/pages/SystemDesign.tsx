import { useNavigate } from 'react-router-dom';
import { resources } from '../data/resources';
import { Server, ExternalLink, BookOpen, ArrowRight } from 'lucide-react';

export default function SystemDesign() {
  const navigate = useNavigate();
  const sdResources = resources.filter(r => r.category === 'System Design');

  const topics = [
    { name: 'Scalability', desc: 'Techniques for handling increasing load' },
    { name: 'Caching', desc: 'Redis, CDN caching, and cache strategies' },
    { name: 'Load Balancing', desc: 'Distributing traffic across servers' },
    { name: 'Databases', desc: 'SQL vs NoSQL, replication, sharding' },
    { name: 'Microservices', desc: 'Service-oriented architecture patterns' },
    { name: 'CAP Theorem', desc: 'Consistency, Availability, Partition tolerance' },
    { name: 'Message Queues', desc: 'Async processing with Kafka, RabbitMQ' },
    { name: 'API Design', desc: 'REST, GraphQL, and API best practices' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">System Design</h1>
        <p className="text-slate-500 mt-1">Learn to design scalable, distributed systems for interviews</p>
      </div>

      {/* Topics grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topics.map(topic => (
          <div key={topic.name} className="card p-5">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mb-3">
              <Server className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-semibold text-slate-900">{topic.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{topic.desc}</p>
          </div>
        ))}
      </div>

      {/* Practice */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-2">Practice System Design</h3>
        <p className="text-sm text-slate-500 mb-4">Test your knowledge with system design questions covering distributed systems concepts.</p>
        <button onClick={() => navigate('/practice/system_design')} className="btn-primary flex items-center gap-2">
          Start Practice <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Resources */}
      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          System Design Resources
        </h3>
        <div className="space-y-3">
          {sdResources.map(res => (
            <div key={res.id} className="p-4 rounded-lg border border-slate-200 hover:border-indigo-200 transition-all">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{res.title}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{res.description}</p>
                  <p className="text-xs text-slate-400 mt-1">{res.source} · {res.resourceType} · {res.estimatedTime}</p>
                </div>
                <a href={res.url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-indigo-600 hover:bg-indigo-50 flex items-center gap-1.5 text-sm whitespace-nowrap">
                  Open <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
