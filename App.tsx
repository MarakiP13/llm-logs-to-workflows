
import React, { useState, useEffect, useCallback } from 'react';
import { WorkflowParser } from './services/parser';
import { LogBlock, Project } from './types';
import { BlockReview } from './components/BlockReview';
import { ProjectDashboard } from './components/ProjectDashboard';

const App: React.FC = () => {
  const [rawLogs, setRawLogs] = useState('');
  const [blocks, setBlocks] = useState<LogBlock[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeStep, setActiveStep] = useState<'input' | 'review' | 'project'>('input');
  const [isParsing, setIsParsing] = useState(false);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('llm_compiler_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setBlocks(parsed.blocks || []);
        setProjects(parsed.projects || []);
        setActiveStep(parsed.activeStep || 'input');
      } catch (e) {
        console.error("Failed to load state", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('llm_compiler_state', JSON.stringify({ blocks, projects, activeStep }));
  }, [blocks, projects, activeStep]);

  const handleParse = () => {
    if (!rawLogs.trim()) return;
    setIsParsing(true);
    
    // Slight timeout to ensure UI updates
    setTimeout(() => {
      const result = WorkflowParser.compile(rawLogs);
      setBlocks(result.blocks);
      setProjects(result.projects);
      setActiveStep('review');
      setIsParsing(false);
    }, 100);
  };

  const toggleBlock = (id: string) => {
    setBlocks(prev => prev.map(b => b.blockId === id ? { ...b, included: !b.included } : b));
  };

  const confirmProject = () => {
    // In a full version, this would filter tasks/questions based on included blocks.
    // For MVP, we proceed with the inferred project view.
    setActiveStep('project');
  };

  const handleReset = () => {
    if (confirm("Clear all current data?")) {
      setRawLogs('');
      setBlocks([]);
      setProjects([]);
      setActiveStep('input');
      localStorage.removeItem('llm_compiler_state');
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">Compiler</h1>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">LLM Log → Workflow</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['input', 'review', 'project'] as const).map((step) => (
                <button
                  key={step}
                  onClick={() => blocks.length > 0 && setActiveStep(step)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeStep === step ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
                  disabled={blocks.length === 0 && step !== 'input'}
                >
                  {step.charAt(0).toUpperCase() + step.slice(1)}
                </button>
              ))}
            </nav>
            <button 
              onClick={handleReset}
              className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
              title="Reset All"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        {/* Input Section */}
        {activeStep === 'input' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-900">Paste Conversation Logs</h2>
                <p className="text-slate-500 text-sm">Paste raw LLM logs here. We'll extract projects, tasks, and next steps deterministically.</p>
              </div>
              <div className="p-6">
                <textarea
                  value={rawLogs}
                  onChange={(e) => setRawLogs(e.target.value)}
                  placeholder="Paste your LLM log here... e.g. 'I want to build a tool for tracking logs. First we need to define the schema...'"
                  className="w-full h-80 p-6 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all resize-none font-mono text-sm"
                />
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleParse}
                    disabled={isParsing || !rawLogs.trim()}
                    className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2 ${isParsing || !rawLogs.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-95'}`}
                  >
                    {isParsing ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Parsing...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                        Parse Logs
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'Segmentation', desc: 'Splits messy text into semantic blocks using line breaks and list patterns.' },
                { title: 'Classification', desc: 'Categorizes blocks as tasks, questions, or decisions using linguistic heuristics.' },
                { title: 'Next Action', desc: 'Automatically generates concrete execution steps based on block type and context.' }
              ].map((feature, i) => (
                <div key={i} className="p-5 bg-white rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-1">{feature.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Section */}
        {activeStep === 'review' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <BlockReview blocks={blocks} onToggle={toggleBlock} />
            <div className="sticky bottom-8 flex justify-center pt-8">
              <button
                onClick={confirmProject}
                className="px-12 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-100 hover:bg-emerald-700 hover:scale-105 transition-all active:scale-95"
              >
                Compile Project Workflow
              </button>
            </div>
          </div>
        )}

        {/* Project View Section */}
        {activeStep === 'project' && projects[0] && (
          <ProjectDashboard project={projects[0]} />
        )}
      </main>

      {/* Persistence Info (Corner) */}
      <div className="fixed bottom-4 right-4 bg-white/50 backdrop-blur border border-slate-200 px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-tighter flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
        LocalStorage Sync Active
      </div>
    </div>
  );
};

export default App;
