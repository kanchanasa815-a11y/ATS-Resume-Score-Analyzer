import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Search, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Briefcase, 
  Lightbulb,
  Loader2,
  ChevronRight,
  Award,
  Target,
  Upload,
  X,
  Linkedin,
  User,
  Share2,
  Smile,
  Meh,
  Frown,
  ArrowUpRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzeResume, analyzeJobMatch, optimizeLinkedIn, type ResumeAnalysis, type JobMatchAnalysis, type LinkedInOptimization } from './services/geminiService';
import * as pdfjsLib from 'pdfjs-dist';
import { 
  ElevatorPitch, 
  InterviewQuestions, 
  Benchmarking, 
  JobRoles, 
  ActionPlan, 
  ScoreBreakdown 
} from './components/AnalysisUI';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [view, setView] = useState<'landing' | 'app' | 'signin' | 'signup'>('landing');
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [jobMatch, setJobMatch] = useState<JobMatchAnalysis | null>(null);
  const [linkedinOpt, setLinkedinOpt] = useState<LinkedInOptimization | null>(null);
  const [activeTab, setActiveTab] = useState<'analysis' | 'match' | 'linkedin'>('analysis');

  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (authEmail && authPassword) {
      setUser({ email: authEmail });
      setView('app');
      setAuthEmail('');
      setAuthPassword('');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    setAnalysis(null);
    setJobMatch(null);
    setLinkedinOpt(null);
    setResumeText('');
    setJobDescription('');
    setFileName(null);
  };

  const extractTextFromPDF = async (file: File) => {
    setIsExtracting(true);
    setError(null);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n';
      }
      
      setResumeText(fullText);
      setFileName(file.name);
    } catch (err) {
      console.error('PDF extraction error:', err);
      setError('Failed to extract text from PDF. Please try pasting the text manually.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      extractTextFromPDF(file);
    } else if (file) {
      setError('Please upload a valid PDF file.');
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    try {
      if (activeTab === 'analysis') {
        const result = await analyzeResume(resumeText);
        setAnalysis(result);
        setActiveTab('analysis');
      } else if (activeTab === 'match') {
        if (!jobDescription.trim()) {
          setError('Please provide a job description for matching.');
          return;
        }
        const result = await analyzeJobMatch(resumeText, jobDescription);
        setJobMatch(result);
      } else {
        const result = await optimizeLinkedIn(resumeText);
        setLinkedinOpt(result);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to analyze. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearFile = () => {
    setFileName(null);
    setResumeText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-rose-500';
  };

  const handleShare = () => {
    if (!analysis) return;
    const summary = `🚀 My Resume Analysis Report\n\nScore: ${analysis.score}/100\nPercentile: Top ${100 - analysis.percentile}%\nTone: ${analysis.tone}\n\nAnalyzed with AI Resume Optimizer`;
    navigator.clipboard.writeText(summary);
    alert('Analysis summary copied to clipboard!');
  };

  if (view === 'signin' || view === 'signup') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-slate-200 p-8"
        >
          <div className="flex flex-col items-center mb-8">
            <div 
              className="bg-indigo-600 p-3 rounded-2xl mb-4 cursor-pointer"
              onClick={() => setView('landing')}
            >
              <FileText className="text-white w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {view === 'signin' ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {view === 'signin' ? 'Sign in to access your analysis' : 'Start your career journey today'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Email Address</label>
              <input 
                type="email" 
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="name@company.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Password</label>
              <input 
                type="password" 
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98] mt-2"
            >
              {view === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              {view === 'signin' ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
                onClick={() => setView(view === 'signin' ? 'signup' : 'signin')}
                className="text-indigo-600 font-bold hover:underline"
              >
                {view === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-white text-slate-900 font-sans overflow-hidden">
        {/* Navigation */}
        <nav className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">ResumeAI</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setView('signin')}
              className="text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
            >
              Log in
            </button>
            <button 
              onClick={() => setView('signup')}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all active:scale-95"
            >
              Sign up
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="max-w-7xl mx-auto px-6 pt-20 pb-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" />
                AI-Powered Career Growth
              </div>
              <h1 className="text-6xl md:text-7xl font-black leading-[0.9] tracking-tight text-slate-900">
                Land your <span className="text-indigo-600">dream job</span> with AI analysis.
              </h1>
              <p className="text-xl text-slate-500 leading-relaxed max-w-lg">
                Stop guessing. Get instant, expert feedback on your resume, optimize for ATS, and stand out to recruiters with our advanced AI advisor.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button 
                  onClick={() => setView('signup')}
                  className="w-full sm:w-auto bg-indigo-600 text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 active:scale-95 flex items-center justify-center gap-2"
                >
                  Get Started Free
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <img 
                      key={i}
                      src={`https://picsum.photos/seed/user${i}/100/100`}
                      className="w-10 h-10 rounded-full border-2 border-white"
                      alt="User"
                      referrerPolicy="no-referrer"
                    />
                  ))}
                  <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-slate-400">
                    +2k
                  </div>
                </div>
                <span className="text-sm text-slate-400 font-medium">Joined by 2,000+ job seekers</span>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 overflow-hidden">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white font-bold">84</div>
                    <div>
                      <div className="text-sm font-bold">Resume Score</div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Great Progress</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-200" />)}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-3/4 bg-slate-50 rounded-full" />
                  <div className="h-4 w-1/2 bg-slate-50 rounded-full" />
                  <div className="h-20 w-full bg-indigo-50/50 rounded-2xl border border-indigo-100 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <div className="h-2 w-24 bg-emerald-200 rounded-full" />
                    </div>
                    <div className="h-2 w-full bg-indigo-100 rounded-full mb-2" />
                    <div className="h-2 w-2/3 bg-indigo-100 rounded-full" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-8 bg-slate-50 rounded-lg" />)}
                  </div>
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-100 rounded-full blur-3xl opacity-50" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-100 rounded-full blur-3xl opacity-50" />
            </motion.div>
          </div>
        </main>

        {/* Features Grid */}
        <section className="bg-slate-50 py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything you need to succeed</h2>
              <p className="text-slate-500">Powerful tools designed to give you a competitive edge.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: Search, title: 'ATS Optimization', desc: 'Pass through applicant tracking systems with ease using our keyword matching.' },
                { icon: Target, title: 'Skill Gap Analysis', desc: 'Identify missing skills required for your target roles and get learning suggestions.' },
                { icon: TrendingUp, title: 'Interview Prep', desc: 'Get personalized tips on how to present your experience during interviews.' }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl border border-slate-200 hover:shadow-lg transition-all">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
                    <feature.icon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setView('landing')}
          >
            <div className="bg-indigo-600 p-2 rounded-lg">
              <FileText className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ResumeAI Advisor</h1>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
              <span>ATS Optimization</span>
              <span>Career Insights</span>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden md:block" />
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-bold text-slate-900 truncate max-w-[150px]">{user?.email}</div>
                <button 
                  onClick={handleLogout}
                  className="text-[10px] font-bold text-rose-500 uppercase tracking-widest hover:underline"
                >
                  Log out
                </button>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border-2 border-white shadow-sm">
                {user?.email?.[0].toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex p-1 bg-slate-100 rounded-xl mb-6 overflow-x-auto no-scrollbar">
              <button 
                onClick={() => setActiveTab('analysis')}
                className={cn(
                  "flex-1 py-2 px-3 text-[10px] font-bold rounded-lg transition-all whitespace-nowrap",
                  activeTab === 'analysis' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Analysis
              </button>
              <button 
                onClick={() => setActiveTab('match')}
                className={cn(
                  "flex-1 py-2 px-3 text-[10px] font-bold rounded-lg transition-all whitespace-nowrap",
                  activeTab === 'match' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Match
              </button>
              <button 
                onClick={() => setActiveTab('linkedin')}
                className={cn(
                  "flex-1 py-2 px-3 text-[10px] font-bold rounded-lg transition-all whitespace-nowrap",
                  activeTab === 'linkedin' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                LinkedIn
              </button>
            </div>

            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              {activeTab === 'analysis' ? (
                <>
                  <Search className="w-5 h-5 text-indigo-600" />
                  Analyze Resume
                </>
              ) : activeTab === 'match' ? (
                <>
                  <Target className="w-5 h-5 text-indigo-600" />
                  Match with Job
                </>
              ) : (
                <>
                  <Linkedin className="w-5 h-5 text-indigo-600" />
                  LinkedIn Optimizer
                </>
              )}
            </h2>
            
            {/* Upload Area */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer text-center mb-4",
                fileName 
                  ? "border-emerald-200 bg-emerald-50/30" 
                  : "border-slate-200 hover:border-indigo-400 hover:bg-slate-50"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf"
                className="hidden"
              />
              
              {isExtracting ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                  <span className="text-sm font-medium text-slate-600">Extracting text...</span>
                </div>
              ) : fileName ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-800 truncate max-w-full px-4">
                    {fileName}
                  </span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); clearFile(); }}
                    className="text-xs text-rose-500 hover:underline flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> Remove
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-slate-100 p-3 rounded-full group-hover:bg-indigo-100 transition-colors">
                    <Upload className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-600">Upload Resume PDF</span>
                  <span className="text-xs text-slate-400">or click to browse</span>
                </div>
              )}
            </div>

            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-100" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400">Resume Content</span>
              </div>
            </div>

            <textarea
              className="w-full h-48 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-sm font-mono bg-slate-50"
              placeholder="Paste your resume content here..."
              value={resumeText}
              onChange={(e) => {
                setResumeText(e.target.value);
                if (fileName) setFileName(null);
              }}
            />

            {activeTab === 'match' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4"
              >
                <div className="relative mb-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-100" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400">Job Description</span>
                  </div>
                </div>
                <textarea
                  className="w-full h-48 p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none text-sm font-mono bg-slate-50"
                  placeholder="Paste the job description you want to match against..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </motion.div>
            )}
            
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || isExtracting || !resumeText.trim()}
              className={cn(
                "w-full mt-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all",
                isAnalyzing || isExtracting
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                  : "bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] shadow-lg shadow-indigo-200"
              )}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  {activeTab === 'analysis' ? <TrendingUp className="w-5 h-5" /> : activeTab === 'match' ? <Target className="w-5 h-5" /> : <Linkedin className="w-5 h-5" />}
                  {activeTab === 'analysis' ? 'Get Analysis' : activeTab === 'match' ? 'Match Job' : 'Optimize Profile'}
                </>
              )}
            </button>
            {error && (
              <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-rose-800 mb-1">Analysis Error</p>
                    <p className="text-xs text-rose-600 leading-relaxed">{error}</p>
                    {error.includes('RESOURCE_EXHAUSTED') || error.includes('429') ? (
                      <div className="mt-3 p-3 bg-white/50 rounded-lg border border-rose-200">
                        <p className="text-[10px] font-bold text-rose-900 uppercase tracking-widest mb-2">Quota Exceeded</p>
                        <p className="text-[10px] text-rose-700 leading-relaxed">
                          You've reached the free limit for the Gemini API. 
                          <br /><br />
                          • <strong>Wait 1-2 minutes</strong> and try again.
                          <br />• Check your limits at <a href="https://aistudio.google.com/" target="_blank" className="underline font-bold">Google AI Studio</a>.
                        </p>
                      </div>
                    ) : error.includes('GEMINI_API_KEY') && (
                      <div className="mt-3 p-3 bg-white/50 rounded-lg border border-rose-200">
                        <p className="text-[10px] font-bold text-rose-900 uppercase tracking-widest mb-2">Local Setup Required</p>
                        <ol className="text-[10px] text-rose-700 space-y-1 list-decimal ml-4">
                          <li>Create a <code className="bg-rose-100 px-1 rounded">.env</code> file in your project root.</li>
                          <li>Add <code className="bg-rose-100 px-1 rounded">GEMINI_API_KEY=your_key</code> to it.</li>
                          <li>Restart your dev server (<code className="bg-rose-100 px-1 rounded">npm run dev</code>).</li>
                        </ol>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
            <h3 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Pro Tip
            </h3>
            <p className="text-sm text-indigo-700 leading-relaxed">
              PDF upload is the fastest way to analyze your resume. We'll automatically extract the text and identify key sections for you.
            </p>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!analysis && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border-2 border-dashed border-slate-200"
              >
                <div className="bg-slate-50 p-6 rounded-full mb-6">
                  <Target className="w-12 h-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to optimize?</h3>
                <p className="text-slate-500 max-w-md">
                  Your comprehensive resume analysis will appear here. Paste your text and click "Get Analysis" to start.
                </p>
              </motion.div>
            )}

            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center p-12"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-indigo-100 rounded-full animate-pulse" />
                  <Loader2 className="w-12 h-12 text-indigo-600 animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h3 className="text-lg font-semibold mt-6 text-slate-900">AI is reading your resume...</h3>
                <p className="text-slate-500 text-sm mt-2">Evaluating skills, keywords, and job fit.</p>
              </motion.div>
            )}

            {activeTab === 'analysis' && analysis && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Score & Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col items-center justify-center text-center relative group">
                    <button 
                      onClick={handleShare}
                      className="absolute top-4 right-4 p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all opacity-0 group-hover:opacity-100"
                      title="Share Report"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Overall Score</h3>
                    <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="80"
                          cy="80"
                          r="72"
                          stroke="currentColor"
                          strokeWidth="10"
                          fill="transparent"
                          className="text-slate-100"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="72"
                          stroke="currentColor"
                          strokeWidth="10"
                          fill="transparent"
                          strokeDasharray={452.39}
                          strokeDashoffset={452.39 * (1 - analysis.score / 100)}
                          strokeLinecap="round"
                          className={cn("transition-all duration-1000 ease-out", getScoreColor(analysis.score))}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={cn("text-4xl font-black", getScoreColor(analysis.score))}>
                          {analysis.score}
                        </span>
                        <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">/ 100</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-full border border-slate-100">
                      {analysis.score >= 80 ? <Smile className="w-4 h-4 text-emerald-500" /> : analysis.score >= 60 ? <Meh className="w-4 h-4 text-amber-500" /> : <Frown className="w-4 h-4 text-rose-500" />}
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                        {analysis.score >= 80 ? 'Highly Competitive' : analysis.score >= 60 ? 'Good Potential' : 'Needs Optimization'}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                    <ScoreBreakdown breakdown={analysis.scoreBreakdown} percentile={analysis.percentile} />
                  </div>
                </div>

                {/* Benchmarking */}
                <div className="grid grid-cols-1 gap-8">
                  <Benchmarking percentile={analysis.percentile} score={analysis.score} />
                </div>

                {/* Elevator Pitch */}
                <ElevatorPitch pitch={analysis.elevatorPitch} />

                {/* Interview & Action Plan */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <InterviewQuestions questions={analysis.interviewQuestions} />
                  <ActionPlan plan={analysis.actionPlan} />
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-6">
                    <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      Key Strengths
                    </h3>
                    <ul className="space-y-3">
                      {analysis.strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-emerald-800">
                          <ChevronRight className="w-4 h-4 mt-0.5 shrink-0 opacity-50" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-rose-50/50 rounded-2xl border border-rose-100 p-6">
                    <h3 className="font-bold text-rose-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-600" />
                      Areas for Improvement
                    </h3>
                    <ul className="space-y-3">
                      {analysis.weaknesses.map((w, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-rose-800">
                          <ChevronRight className="w-4 h-4 mt-0.5 shrink-0 opacity-50" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Career Matches */}
                <JobRoles roles={analysis.jobRoles} />

                {/* Detailed Suggestions */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-amber-500" />
                    Detailed Optimization Strategy
                  </h3>
                  <div className="markdown-body">
                    <Markdown>{analysis.suggestions}</Markdown>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'match' && jobMatch && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Match Score Card */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col md:flex-row items-center gap-8">
                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-100"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={364.4}
                        strokeDashoffset={364.4 - (364.4 * jobMatch.matchScore) / 100}
                        className={cn("transition-all duration-1000", getScoreColor(jobMatch.matchScore))}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={cn("text-3xl font-black", getScoreColor(jobMatch.matchScore))}>
                        {jobMatch.matchScore}%
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Match</span>
                    </div>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Job Match Analysis</h2>
                    <p className="text-slate-500 leading-relaxed">
                      Your resume has a {jobMatch.matchScore}% match with the provided job description.
                    </p>
                  </div>
                </div>

                {/* Missing Keywords & Gaps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-amber-50/50 rounded-2xl border border-amber-100 p-6">
                    <h3 className="font-bold text-amber-900 mb-4 flex items-center gap-2">
                      <Search className="w-5 h-5 text-amber-600" />
                      Missing Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {jobMatch.missingKeywords.map((kw, i) => (
                        <span key={i} className="px-2 py-1 bg-white border border-amber-200 text-amber-800 rounded-lg text-xs font-medium">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-rose-50/50 rounded-2xl border border-rose-100 p-6">
                    <h3 className="font-bold text-rose-900 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-rose-600" />
                      Experience Gaps
                    </h3>
                    <ul className="space-y-3">
                      {jobMatch.resumeGaps.map((gap, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-rose-800">
                          <ChevronRight className="w-4 h-4 mt-0.5 shrink-0 opacity-50" />
                          {gap}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Tailoring Suggestions */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-indigo-600" />
                    How to Tailor Your Resume
                  </h3>
                  <div className="markdown-body">
                    <Markdown>{jobMatch.tailoringSuggestions}</Markdown>
                  </div>
                </div>

                {/* Cover Letter */}
                <div className="bg-slate-900 rounded-3xl p-8 text-white">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    Tailored Cover Letter
                  </h3>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 font-serif text-slate-300 leading-relaxed whitespace-pre-wrap">
                    <Markdown>{jobMatch.coverLetter}</Markdown>
                  </div>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(jobMatch.coverLetter);
                      alert('Cover letter copied to clipboard!');
                    }}
                    className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2"
                  >
                    Copy to Clipboard
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'linkedin' && linkedinOpt && !isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Headline Card */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="bg-indigo-600 p-3 rounded-2xl">
                      <Linkedin className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">LinkedIn Profile Optimization</h2>
                      <p className="text-slate-500 text-sm">Tailored suggestions to boost your professional presence.</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Recommended Headline</h4>
                    <p className="text-lg font-bold text-slate-800 leading-tight">
                      {linkedinOpt.headline}
                    </p>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(linkedinOpt.headline);
                        alert('Headline copied!');
                      }}
                      className="mt-4 text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      Copy Headline
                    </button>
                  </div>
                </div>

                {/* About Section */}
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" />
                    Professional Summary (About)
                  </h3>
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 markdown-body">
                    <Markdown>{linkedinOpt.about}</Markdown>
                  </div>
                </div>

                {/* Experience & Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-indigo-600" />
                      Experience Tips
                    </h3>
                    <div className="markdown-body text-sm">
                      <Markdown>{linkedinOpt.experienceSuggestions}</Markdown>
                    </div>
                  </div>
                  <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-600" />
                      Skills to Highlight
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {linkedinOpt.skillsToHighlight.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* General Profile Tips */}
                <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    General Profile Tips
                  </h3>
                  <div className="markdown-body prose-invert text-sm">
                    <Markdown>{linkedinOpt.profileTips}</Markdown>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200 mt-12 text-center">
        <p className="text-slate-400 text-sm">
          Powered by Gemini AI • Built for Career Growth
        </p>
      </footer>
    </div>
  );
}
