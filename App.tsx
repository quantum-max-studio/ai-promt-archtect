import React, { useState } from 'react';
import { optimizeUserPrompt, optimizeImageEdit } from './services/geminiService';
import { AppState, OptimizedResult, TabView } from './types';
import PromptInput from './components/PromptInput';
import ImageEditor from './components/ImageEditor';
import ResultCard from './components/ResultCard';
import { Wand2, AlertCircle, ImageIcon, Terminal } from './components/Icons';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [activeTab, setActiveTab] = useState<TabView>(TabView.TEXT);
  const [result, setResult] = useState<OptimizedResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTextOptimization = async (rawInput: string, targetModel: string) => {
    setAppState(AppState.LOADING);
    setError(null);
    setResult(null);

    try {
      const optimizedData = await optimizeUserPrompt(rawInput, targetModel);
      setResult(optimizedData);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      setAppState(AppState.ERROR);
      setError(err.message || "Something went wrong while optimizing the prompt.");
    }
  };

  const handleImageOptimization = async (imageBase64: string, prompt: string, selectionInfo: string, model: string) => {
    setAppState(AppState.LOADING);
    setError(null);
    setResult(null);
    
    try {
        const optimizedData = await optimizeImageEdit(imageBase64, prompt, selectionInfo, model);
        setResult(optimizedData);
        setAppState(AppState.SUCCESS);
    } catch (err: any) {
        setAppState(AppState.ERROR);
        setError(err.message || "Something went wrong processing the image edit.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-brand-500/30 selection:text-brand-200">
      
      {/* Header Background Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-brand-500/20 rounded-full blur-[120px] -z-10 pointer-events-none opacity-50" />

      {/* Main Container */}
      <main className="container mx-auto px-4 py-8 md:py-16 flex flex-col items-center">
        
        {/* Branding */}
        <div className="text-center mb-8 space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-slate-800/50 rounded-2xl mb-4 border border-slate-700 ring-1 ring-white/10 shadow-xl">
            <Wand2 className="text-brand-400 w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400">
            Prompt<span className="text-brand-400">Architect</span> AI
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Stop guessing. Turn your raw ideas into engineering-grade prompts for Gemini, Midjourney, and Gen-Fill.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center p-1 bg-slate-900/80 border border-slate-800 rounded-xl mb-8 shadow-inner">
            <button
                onClick={() => { setActiveTab(TabView.TEXT); setAppState(AppState.IDLE); setResult(null); }}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === TabView.TEXT 
                    ? 'bg-slate-800 text-brand-300 shadow-sm ring-1 ring-slate-700' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
            >
                <Terminal size={16} />
                <span>Text-to-Prompt</span>
            </button>
            <button
                onClick={() => { setActiveTab(TabView.IMAGE); setAppState(AppState.IDLE); setResult(null); }}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === TabView.IMAGE 
                    ? 'bg-slate-800 text-brand-300 shadow-sm ring-1 ring-slate-700' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
            >
                <ImageIcon size={16} />
                <span>Image Studio</span>
            </button>
        </div>

        {/* Dynamic Content Area */}
        <div className="w-full transition-all duration-500 ease-in-out">
            <div className={activeTab === TabView.TEXT ? 'block' : 'hidden'}>
                <PromptInput 
                    onSubmit={handleTextOptimization} 
                    isLoading={appState === AppState.LOADING} 
                />
            </div>
            
            <div className={activeTab === TabView.IMAGE ? 'block' : 'hidden'}>
                <ImageEditor 
                    onSubmit={handleImageOptimization}
                    isLoading={appState === AppState.LOADING}
                />
            </div>
        </div>

        {/* Error State */}
        {appState === AppState.ERROR && (
          <div className="mt-8 p-4 bg-red-900/20 border border-red-500/30 text-red-300 rounded-lg flex items-center space-x-3 max-w-2xl animate-fade-in w-full justify-center">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* Result Section */}
        {appState === AppState.SUCCESS && result && (
          <ResultCard result={result} />
        )}

        {/* Empty State / Features */}
        {appState === AppState.IDLE && (
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full text-slate-400">
            <Feature 
              title={activeTab === TabView.TEXT ? "Model Detection" : "Visual Analysis"}
              desc={activeTab === TabView.TEXT 
                ? "Automatically detects if you are writing for Midjourney, Gemini, or a code assistant."
                : "Analyzes uploaded images and selected pixels to understand visual context."}
            />
            <Feature 
              title={activeTab === TabView.TEXT ? "Smart Structuring" : "Precision Inpainting"}
              desc={activeTab === TabView.TEXT 
                ? "Applies industry-standard formatting (Chain-of-Thought, Persona, Parameters)."
                : "Generates exact prompts for generative fill based on your specific selection."}
            />
            <Feature 
              title="Clear English" 
              desc="Converts vague or broken sentences into precise, high-perplexity instructions."
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 w-full py-6 text-center text-slate-600 text-sm pointer-events-none">
        <p>Powered by Google Gemini 2.5 Flash</p>
      </footer>
    </div>
  );
}

// Simple helper component for features
const Feature = ({ title, desc }: { title: string, desc: string }) => (
  <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-brand-500/30 transition-colors">
    <h3 className="text-slate-200 font-semibold mb-2">{title}</h3>
    <p className="text-sm leading-relaxed">{desc}</p>
  </div>
);

export default App;