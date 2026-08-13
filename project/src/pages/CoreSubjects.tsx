import { useNavigate } from 'react-router-dom';
import { coreCsSubjects } from '../data/coreCsQuestions';
import { resources } from '../data/resources';
import { Database, Server, Network, Cpu, Code2, ArrowRight, BookOpen } from 'lucide-react';

const subjectIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  DBMS: Database,
  OS: Server,
  CN: Network,
  CO: Cpu,
  OOP: Code2,
};

const subjectDescriptions: Record<string, string> = {
  DBMS: 'Database Management Systems — SQL, normalization, transactions, indexing, and distributed databases.',
  OS: 'Operating Systems — processes, threads, scheduling, memory management, and synchronization.',
  CN: 'Computer Networks — OSI model, TCP/UDP, protocols, routing, and network security.',
  CO: 'Computer Organization — CPU architecture, memory hierarchy, pipelining, and instruction sets.',
  OOP: 'Object-Oriented Programming — encapsulation, inheritance, polymorphism, and design principles.',
};

export default function CoreSubjects() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">Core CS Subjects</h1>
        <p className="text-slate-500 mt-1">Master the fundamental computer science subjects for placement interviews</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {coreCsSubjects.map((subject) => {
          const Icon = subjectIcons[subject.name] || BookOpen;
          const subjectResources = resources.filter(r => r.subject === subject.name);
          return (
            <div key={subject.name} className="card p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{subject.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{subjectDescriptions[subject.name]}</p>
                  <p className="text-xs text-slate-400 mt-2">{subject.topics.length} topics · {subjectResources.length} resources</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => navigate(`/practice/${subject.name}`)}
                  className="btn-primary text-sm flex-1 flex items-center justify-center gap-1.5"
                >
                  Practice <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate(`/resources/Core%20CS`)}
                  className="btn-secondary text-sm"
                >
                  Resources
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
