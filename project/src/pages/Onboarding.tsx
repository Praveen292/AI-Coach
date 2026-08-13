import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { experienceLevels, knowledgeLevels } from '../data/roadmap';
import { Loader2, ArrowRight, Brain, CheckCircle2 } from 'lucide-react';

export default function Onboarding() {
  const { profile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [experience, setExperience] = useState('Beginner');
  const [knowsDsa, setKnowsDsa] = useState('No');
  const [knowsCoreCs, setKnowsCoreCs] = useState('No');

  async function handleComplete() {
    setLoading(true);
    await updateProfile({
      self_declared_level: experience,
      evaluated_level: experience,
      knows_dsa: knowsDsa,
      knows_core_cs: knowsCoreCs,
      confidence: experience === 'Beginner' ? 0.5 : 0.3,
    });
    setLoading(false);
    navigate('/dashboard');
  }

  const steps = [
    {
      title: 'What is your current experience level?',
      subtitle: 'This helps us personalize your learning path',
      content: (
        <div className="space-y-3">
          {experienceLevels.map((level) => (
            <button
              key={level}
              onClick={() => setExperience(level)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                experience === level
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{level}</p>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {level === 'Beginner' && 'New to programming and CS concepts'}
                    {level === 'Intermediate' && 'Some programming experience, familiar with basics'}
                    {level === 'Advanced' && 'Strong fundamentals, preparing for interviews'}
                  </p>
                </div>
                {experience === level && <CheckCircle2 className="w-6 h-6 text-indigo-600" />}
              </div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: 'Do you know Data Structures & Algorithms?',
      subtitle: 'DSA is a critical component of placement interviews',
      content: (
        <div className="space-y-3">
          {knowledgeLevels.map((level) => (
            <button
              key={level}
              onClick={() => setKnowsDsa(level)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                knowsDsa === level
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-900">{level}</p>
                {knowsDsa === level && <CheckCircle2 className="w-6 h-6 text-indigo-600" />}
              </div>
            </button>
          ))}
        </div>
      ),
    },
    {
      title: 'Do you know Core CS subjects?',
      subtitle: 'DBMS, OS, Computer Networks, OOP, Computer Organization',
      content: (
        <div className="space-y-3">
          {knowledgeLevels.map((level) => (
            <button
              key={level}
              onClick={() => setKnowsCoreCs(level)}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                knowsCoreCs === level
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-900">{level}</p>
                {knowsCoreCs === level && <CheckCircle2 className="w-6 h-6 text-indigo-600" />}
              </div>
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 p-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
            <Brain className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
            <p className="text-sm text-slate-500">Let's set up your learning profile</p>
          </div>
        </div>

        <div className="card p-8">
          {/* Progress dots */}
          <div className="flex gap-2 mb-6">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  i <= step ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-1">{steps[step].title}</h2>
          <p className="text-sm text-slate-500 mb-6">{steps[step].subtitle}</p>

          {steps[step].content}

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="btn-secondary flex-1">
                Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(step + 1)} className="btn-primary flex-1 flex items-center justify-center gap-2">
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleComplete} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                {loading ? 'Setting up...' : 'Get Started'}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4">
          You selected {experience}. {experience !== 'Beginner' && 'A pre-assessment may be recommended to verify your level.'}
        </p>
      </div>
    </div>
  );
}
