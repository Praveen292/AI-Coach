import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { calculateReadiness } from '../lib/readiness';
import type { PracticeResult, Submission, Assessment, Interview, ChatMessage } from '../lib/types';
import { Bot, Send, Sparkles, Trash2, Loader2, User } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const SUGGESTED_PROMPTS = [
  'What should I study today?',
  'Why am I weak in DSA?',
  'Explain binary search.',
  'Give me a DBMS interview question.',
  'Which topic should I practice next?',
  'How ready am I for placement?',
];

export default function AIChat() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState<Record<string, unknown>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadData() {
      if (!profile?.id) return;
      const [pr, sub, asmt, int, chat] = await Promise.all([
        supabase.from('practice_results').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('submissions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('assessments').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('interviews').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('chat_messages').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      ]);

      setMessages((chat.data || []) as ChatMessage[]);

      const readiness = calculateReadiness(
        (pr.data || []) as PracticeResult[],
        (sub.data || []) as Submission[],
        (asmt.data || []) as Assessment[],
        (int.data || []) as Interview[],
        profile.streak || 0
      );

      const weakTopics: string[] = [];
      readiness.components.forEach(c => {
        if (c.status === 'In Progress' && c.performance < 0.6) weakTopics.push(c.name);
      });

      setContext({
        fullName: profile.full_name,
        programmingLanguage: profile.programming_language,
        targetRole: profile.target_role,
        currentLevel: profile.current_level,
        evaluatedLevel: profile.evaluated_level,
        overallReadiness: readiness.overall,
        dsaSolved: readiness.dsaSolved,
        dsaAccuracy: readiness.dsaAccuracy,
        interviewReadiness: readiness.interviewReadiness,
        weakTopics,
        learningProfile: readiness.learningProfile,
        streak: readiness.streak,
      });
    }
    loadData();
  }, [profile?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || !profile?.id || loading) return;
    setInput('');
    setLoading(true);

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      user_id: profile.id,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);

    // Save user message
    await supabase.from('chat_messages').insert({
      user_id: profile.id,
      role: 'user',
      content: text,
    });

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-coach`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ message: text, context }),
      });

      if (!response.ok) throw new Error('AI service unavailable');

      const data = await response.json();
      const aiContent = data.response || 'I apologize, but I could not generate a response at this time.';

      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        user_id: profile.id,
        role: 'assistant',
        content: aiContent,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMsg]);

      await supabase.from('chat_messages').insert({
        user_id: profile.id,
        role: 'assistant',
        content: aiContent,
      });
    } catch (err) {
      const errMsg: ChatMessage = {
        id: crypto.randomUUID(),
        user_id: profile.id,
        role: 'assistant',
        content: 'AI service is currently unavailable. Please try again later.',
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    }

    setLoading(false);
  }

  async function clearChat() {
    if (!profile?.id) return;
    await supabase.from('chat_messages').delete().eq('user_id', profile.id);
    setMessages([]);
  }

  return (
    <div className="space-y-4 animate-fade-in h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">AI Coach</h1>
          <p className="text-slate-500 mt-1">Your personal placement preparation assistant</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn-ghost text-red-500 hover:bg-red-50 flex items-center gap-2 text-sm">
            <Trash2 className="w-4 h-4" /> Clear
          </button>
        )}
      </div>

      {/* Chat area */}
      <div className="card flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-4">
                <Bot className="w-9 h-9 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">Hi, I'm your AI Coach!</h3>
              <p className="text-sm text-slate-500 mb-6">Ask me anything about your placement preparation</p>
              <div className="grid sm:grid-cols-2 gap-2 max-w-lg mx-auto">
                {SUGGESTED_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="p-3 rounded-lg border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/30 text-left text-sm text-slate-700 transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user'
                  ? 'bg-slate-200'
                  : 'bg-gradient-to-br from-indigo-500 to-violet-500'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-600" /> : <Bot className="w-4 h-4 text-white" />}
              </div>
              <div className={`max-w-[75%] p-3 rounded-2xl ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-sm'
                  : 'bg-slate-100 text-slate-800 rounded-tl-sm'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-slate-100 p-3 rounded-2xl rounded-tl-sm">
                <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-slate-200 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
              placeholder="Ask your AI Coach anything..."
              className="input-field flex-1"
              disabled={loading}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              className="btn-primary flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
