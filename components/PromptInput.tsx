import React, { useState } from 'react';
import { Sparkles } from './Icons';

interface PromptInputProps {
  onSubmit: (input: string, model: string) => void;
  isLoading: boolean;
}

const MODELS = [
  { id: 'auto', label: '✨ Auto-detect Model' },
  { label: '── TEXT / LLMs ──', options: [
    { id: 'Gemini 1.5 Pro', label: 'Gemini 1.5 Pro / Flash' },
    { id: 'GPT-4o', label: 'GPT-4o / GPT-4 Turbo' },
    { id: 'Claude 3.5 Sonnet', label: 'Claude 3.5 Sonnet / Opus' },
    { id: 'Llama 3', label: 'Meta Llama 3' },
    { id: 'Mistral Large', label: 'Mistral Large' },
  ]},
  { label: '── IMAGE GENERATION ──', options: [
    { id: 'Midjourney v6', label: 'Midjourney v6' },
    { id: 'DALL-E 3', label: 'DALL-E 3' },
    { id: 'Stable Diffusion XL', label: 'Stable Diffusion XL (SDXL)' },
    { id: 'Leonardo.ai', label: 'Leonardo.ai' },
    { id: 'Adobe Firefly', label: 'Adobe Firefly' },
  ]},
  { label: '── VIDEO GENERATION ──', options: [
    { id: 'Runway Gen-3', label: 'Runway Gen-3 / Gen-2' },
    { id: 'Pika Labs', label: 'Pika Labs' },
    { id: 'Sora', label: 'OpenAI Sora' },
    { id: 'Luma Dream Machine', label: 'Luma Dream Machine' },
  ]},
  { label: '── AUDIO / MUSIC ──', options: [
    { id: 'Suno v3', label: 'Suno AI v3' },
    { id: 'Udio', label: 'Udio' },
  ]}
];

const PromptInput: React.FC<PromptInputProps> = ({ onSubmit, isLoading }) => {
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState('auto');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input, selectedModel);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.metaKey) {
      if (input.trim() && !isLoading) {
        onSubmit(input, selectedModel);
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-accent-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative bg-slate-900 rounded-xl border border-slate-700 shadow-2xl p-1">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want (e.g. 'A futuristic city video', 'Python script for SEO', 'Upbeat 80s pop song')..."
            className="w-full bg-slate-900 text-slate-100 placeholder-slate-500 rounded-lg p-6 min-h-[120px] outline-none resize-none text-lg leading-relaxed font-light"
            disabled={isLoading}
          />
          <div className="flex flex-col sm:flex-row justify-between items-center px-4 pb-3 pt-2 gap-3 sm:gap-0">
             
             {/* Left side: Model Selector & Hint */}
             <div className="flex items-center space-x-3 w-full sm:w-auto">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={isLoading}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg border border-slate-700 px-3 py-2 outline-none focus:ring-1 focus:ring-brand-500 transition-colors cursor-pointer appearance-none max-w-[200px] truncate"
                >
                  <option value="auto">✨ Auto-detect Model</option>
                  {MODELS.filter(g => g.label).map((group, idx) => (
                    group.options ? (
                      <optgroup key={idx} label={group.label} className="bg-slate-800 text-slate-400 font-semibold">
                        {group.options.map(opt => (
                          <option key={opt.id} value={opt.id} className="text-slate-100 font-normal">
                            {opt.label}
                          </option>
                        ))}
                      </optgroup>
                    ) : null
                  ))}
                </select>
                <span className="hidden sm:inline text-xs text-slate-500">
                  CMD+Enter
                </span>
             </div>

             {/* Right side: Submit Button */}
             <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-2.5 rounded-lg font-medium transition-all duration-300 ${
                !input.trim() || isLoading
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white shadow-lg shadow-brand-500/25 transform hover:-translate-y-0.5'
              }`}
            >
              <span>Optimize</span>
              {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Sparkles size={18} />
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PromptInput;