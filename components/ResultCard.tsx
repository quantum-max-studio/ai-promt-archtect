import React, { useState } from 'react';
import { OptimizedResult } from '../types';
import { Copy, Check, Bot, Zap, Terminal } from './Icons';

interface ResultCardProps {
  result: OptimizedResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(result.optimizedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-12 animate-fade-in-up">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex items-center space-x-3">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
            <Bot size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Target Model</p>
            <p className="text-slate-100 font-medium">{result.detectedModel}</p>
          </div>
        </div>

        <div className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex items-center space-x-3">
          <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
            <Zap size={20} />
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Strategy</p>
            <p className="text-slate-100 font-medium">{result.strategyUsed}</p>
          </div>
        </div>
      </div>

      {/* Main Output */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur opacity-20"></div>
        <div className="relative bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
          
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
             <div className="flex items-center space-x-2">
                <Terminal size={18} className="text-brand-400"/>
                <span className="text-slate-200 font-medium">Optimized Prompt</span>
             </div>
             <button 
                onClick={handleCopy}
                className="flex items-center space-x-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md border border-slate-700"
             >
                {copied ? <Check size={14} className="text-green-400"/> : <Copy size={14}/>}
                <span>{copied ? 'Copied!' : 'Copy Prompt'}</span>
             </button>
          </div>

          <div className="p-6 bg-slate-900">
            <pre className="whitespace-pre-wrap font-mono text-sm md:text-base text-slate-300 leading-relaxed break-words bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
              {result.optimizedPrompt}
            </pre>
          </div>
          
          <div className="px-6 py-4 bg-slate-800/30 border-t border-slate-800">
            <h4 className="text-sm font-semibold text-slate-300 mb-1">Why this works:</h4>
            <p className="text-sm text-slate-400 leading-relaxed">{result.explanation}</p>
          </div>

        </div>
      </div>
      
      {result.variables && result.variables.length > 0 && (
         <div className="mt-4 p-4 rounded-lg bg-yellow-900/10 border border-yellow-700/30 text-yellow-500/90 text-sm">
            <span className="font-bold mr-2">Variables to fill:</span>
            {result.variables.join(', ')}
         </div>
      )}

    </div>
  );
};

export default ResultCard;