import React from 'react';
import { 
  Search, 
  TrendingUp, 
  FileText, 
  Award, 
  Target, 
  CheckCircle2, 
  Briefcase, 
  Mic, 
  HelpCircle, 
  Quote,
  Trophy,
  ChevronRight,
  Share2,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  CartesianGrid, 
  Tooltip 
} from 'recharts';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ElevatorPitch({ pitch }: { pitch: string }) {
  return (
    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-1/4 -translate-y-1/4">
        <Quote className="w-64 h-64" />
      </div>
      <div className="relative z-10">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Mic className="w-5 h-5 text-indigo-300" />
          Your Elevator Pitch
        </h3>
        <p className="text-lg font-medium leading-relaxed italic">
          "{pitch}"
        </p>
        <button 
          onClick={() => {
            navigator.clipboard.writeText(pitch);
            alert('Elevator pitch copied!');
          }}
          className="mt-6 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
        >
          Copy Pitch
        </button>
      </div>
    </div>
  );
}

export function InterviewQuestions({ questions }: { questions: string[] }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-indigo-600" />
        Predicted Interview Questions
      </h3>
      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0">
              {i + 1}
            </span>
            <p className="text-sm text-slate-700 font-medium">{q}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Benchmarking({ percentile, score }: { percentile: number, score: number }) {
  const data = [
    { name: 'Bottom 25%', value: 40 },
    { name: 'Average', value: 65 },
    { name: 'Top 10%', value: 90 },
    { name: 'You', value: score },
  ].sort((a, b) => a.value - b.value);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          Industry Benchmarking
        </h3>
        <div className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-100">
          Top {100 - percentile}%
        </div>
      </div>
      
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
            <Tooltip 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ fontWeight: 'bold', color: '#6366f1' }}
            />
            <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <p className="mt-4 text-sm text-slate-500 text-center">
        Your profile is stronger than <span className="font-bold text-indigo-600">{percentile}%</span> of candidates in your industry.
      </p>
    </div>
  );
}

export function JobRoles({ roles }: { roles: any[] }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <Briefcase className="w-5 h-5 text-indigo-600" />
        Top Career Matches
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {roles.map((item, i) => (
          <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-900">{item.role}</span>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Recommended Role</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-sm font-black text-indigo-600">{item.match}%</span>
              <div className="w-16 h-1 bg-slate-200 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${item.match}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActionPlan({ plan }: { plan: any[] }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <Target className="w-5 h-5 text-indigo-600" />
        Actionable Improvement Plan
      </h3>
      <div className="space-y-4">
        {plan.map((item, i) => (
          <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className={cn(
              "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest shrink-0",
              item.priority === 'High' ? 'bg-rose-100 text-rose-600' : 
              item.priority === 'Medium' ? 'bg-amber-100 text-amber-600' : 
              'bg-blue-100 text-blue-600'
            )}>
              {item.priority}
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-slate-900 mb-1">{item.task}</h4>
              <p className="text-xs text-slate-500">
                <span className="font-bold text-slate-700">Impact:</span> {item.impact}
              </p>
            </div>
            <div className="shrink-0">
              <div className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-slate-300" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScoreBreakdown({ breakdown, percentile }: { breakdown: any, percentile: number }) {
  const categories = [
    { label: 'ATS Compatibility', value: breakdown.ats, icon: Search, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Formatting & Style', value: breakdown.formatting, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Keyword Density', value: breakdown.keywords, icon: Target, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Impact & Content', value: breakdown.impact, icon: Award, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Score Breakdown</h4>
        <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100">
          Top {100 - percentile}% of candidates
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {categories.map((cat, i) => (
          <div key={i} className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center gap-4">
            <div className={cn("p-2.5 rounded-xl", cat.bg)}>
              <cat.icon className={cn("w-5 h-5", cat.color)} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-600">{cat.label}</span>
                <span className="text-xs font-bold text-slate-900">{cat.value}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${cat.value}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={cn("h-full rounded-full", cat.color.replace('text', 'bg'))}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
