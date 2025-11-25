import React, { useState, useRef, useEffect } from 'react';
import { Upload, Eraser, MousePointer2, Grid3X3, Sparkles, Image as ImageIcon, Palette } from 'lucide-react';

interface ImageEditorProps {
  onSubmit: (image: string, prompt: string, selectionInfo: string, model: string) => void;
  isLoading: boolean;
}

const MODELS = [
    { id: 'Adobe Firefly', label: 'Adobe Firefly (Gen Fill)' },
    { id: 'Stable Diffusion Inpaint', label: 'Stable Diffusion Inpaint' },
    { id: 'Midjourney v6 Vary Region', label: 'Midjourney Vary Region' },
    { id: 'DALL-E 3 Editor', label: 'DALL-E 3 Editor' },
];

const GRID_SIZE = 40; // Number of cells across

const ImageEditor: React.FC<ImageEditorProps> = ({ onSubmit, isLoading }) => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('Adobe Firefly');
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [isDrawing, setIsDrawing] = useState(false);
  const [gridVisible, setGridVisible] = useState(true);
  const [selectionColor, setSelectionColor] = useState<'red' | 'blue'>('red');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to get coordinates from cell key
  const getCellCoords = (key: string) => {
    const [x, y] = key.split(',').map(Number);
    return { x, y };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImage(event.target.result as string);
          setSelectedCells(new Set()); // Reset selection
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;

    const img = new Image();
    img.src = image;
    img.onload = () => {
      // Fit image to container width while maintaining aspect ratio
      const containerWidth = containerRef.current?.clientWidth || 600;
      const scale = containerWidth / img.width;
      const width = containerWidth;
      const height = img.height * scale;

      canvas.width = width;
      canvas.height = height;

      // Draw original image
      ctx.drawImage(img, 0, 0, width, height);

      // Cell dimensions
      const cellWidth = width / GRID_SIZE;
      const cellHeight = height / (GRID_SIZE * (height/width));

      // Draw selection
      if (selectionColor === 'red') {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.4)'; // Red-500 with opacity
      } else {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.4)'; // Blue-500 with opacity
      }

      selectedCells.forEach(key => {
        const { x, y } = getCellCoords(key);
        ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth, cellHeight);
      });

      // Draw Grid Lines (optional visual aid)
      if (gridVisible) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 0.5;
        
        const rows = Math.floor(height / cellHeight);
        
        for (let i = 0; i <= GRID_SIZE; i++) {
          ctx.beginPath();
          ctx.moveTo(i * cellWidth, 0);
          ctx.lineTo(i * cellWidth, height);
          ctx.stroke();
        }
        for (let j = 0; j <= rows; j++) {
            ctx.beginPath();
            ctx.moveTo(0, j * cellHeight);
            ctx.lineTo(width, j * cellHeight);
            ctx.stroke();
        }
      }
    };
  };

  useEffect(() => {
    draw();
  }, [image, selectedCells, gridVisible, selectionColor]);

  const handleInteraction = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const width = canvasRef.current.width;
    const height = canvasRef.current.height;
    
    // Calculate cell index
    const cellWidth = width / GRID_SIZE;
    const cellHeight = height / (GRID_SIZE * (height/width));
    
    const cellX = Math.floor(x / cellWidth);
    const cellY = Math.floor(y / cellHeight);
    
    const key = `${cellX},${cellY}`;

    if (isDrawing) {
      const newSelection = new Set(selectedCells);
      if (e.buttons === 1) { // Left click add
         newSelection.add(key);
      } else if (e.buttons === 2) { // Right click remove (optional)
         newSelection.delete(key);
      }
      setSelectedCells(newSelection);
    }
  };

  const handleSubmit = () => {
      if (!image || !prompt) return;
      
      // Calculate bounding box of selection for context
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      selectedCells.forEach(key => {
          const { x, y } = getCellCoords(key);
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
      });

      // Normalize to 0-100% relative coordinates
      const width = canvasRef.current?.width || 100;
      const height = canvasRef.current?.height || 100;
      const cellW = width / GRID_SIZE;
      const cellH = height / (GRID_SIZE * (height/width));
      
      const selectionInfo = selectedCells.size > 0 
        ? `Pixels selected (${selectionColor}) roughly from X:${(minX * cellW / width * 100).toFixed(0)}% to ${(maxX * cellW / width * 100).toFixed(0)}%, Y:${(minY * cellH / height * 100).toFixed(0)}% to ${(maxY * cellH / height * 100).toFixed(0)}%`
        : "No specific region selected (Whole Image)";

      // Remove prefix from base64 if present for pure data
      const base64Data = image.split(',')[1];
      onSubmit(base64Data, prompt, selectionInfo, selectedModel);
  };

  if (!image) {
    return (
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="w-full max-w-3xl mx-auto h-80 border-2 border-dashed border-slate-700 bg-slate-900/50 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 hover:bg-slate-800/50 transition-all group"
      >
        <div className="p-4 bg-slate-800 rounded-full mb-4 group-hover:scale-110 transition-transform">
            <Upload className="text-brand-400 w-8 h-8" />
        </div>
        <p className="text-slate-300 font-medium text-lg">Upload an image to start editing</p>
        <p className="text-slate-500 text-sm mt-2">Click or drag and drop</p>
        <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload} 
            accept="image/*" 
            className="hidden" 
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-fade-in">
        
        {/* Toolbar */}
        <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-xl border border-slate-700">
            <div className="flex items-center space-x-2">
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors tooltip"
                    title="Change Image"
                >
                    <ImageIcon size={20} />
                </button>
                <div className="h-6 w-px bg-slate-700 mx-2"></div>
                <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-900/50 px-3 py-1.5 rounded-md border border-slate-800">
                    <MousePointer2 size={14} className={selectionColor === 'red' ? 'text-red-400' : 'text-blue-400'} />
                    <span>Paint: </span>
                    <button 
                        onClick={() => setSelectionColor('red')}
                        className={`w-4 h-4 rounded-full bg-red-500/80 border ${selectionColor === 'red' ? 'border-white ring-1 ring-red-500' : 'border-transparent'}`}
                    />
                    <button 
                        onClick={() => setSelectionColor('blue')}
                        className={`w-4 h-4 rounded-full bg-blue-500/80 border ${selectionColor === 'blue' ? 'border-white ring-1 ring-blue-500' : 'border-transparent'}`}
                    />
                </div>
            </div>
            
            <button 
                onClick={() => setSelectedCells(new Set())}
                className="flex items-center space-x-2 text-xs text-slate-400 hover:text-red-400 px-3 py-1.5 hover:bg-red-500/10 rounded-md transition-colors"
            >
                <Eraser size={14} />
                <span>Clear Selection</span>
            </button>
        </div>

        {/* Canvas Area */}
        <div 
            ref={containerRef}
            className="relative w-full rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-950"
            style={{ minHeight: '300px' }}
        >
            <canvas
                ref={canvasRef}
                onMouseDown={(e) => { setIsDrawing(true); handleInteraction(e); }}
                onMouseMove={(e) => { if(isDrawing) handleInteraction(e); }}
                onMouseUp={() => setIsDrawing(false)}
                onMouseLeave={() => setIsDrawing(false)}
                className="cursor-crosshair w-full h-auto block touch-none"
            />
            {selectedCells.size === 0 && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center opacity-80">
                   <p className="text-white font-bold bg-black/50 px-4 py-2 rounded-lg backdrop-blur-sm">Touch/Drag to Select Pixels</p>
                </div>
            )}
        </div>

        {/* Input Area */}
        <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-xl p-1">
             <div className="flex flex-col gap-2 p-2">
                <div className="flex items-center gap-3 px-2">
                    <Grid3X3 className="text-brand-500 w-5 h-5" />
                    <input
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={`What should happen to the ${selectionColor} pixels?`}
                        className="w-full bg-transparent text-slate-100 placeholder-slate-500 outline-none text-lg py-2"
                        disabled={isLoading}
                    />
                </div>
                
                <div className="h-px bg-slate-800 w-full my-1"></div>

                <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
                    <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value)}
                        className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg px-3 py-2 outline-none border border-slate-700 focus:border-brand-500 transition-colors"
                    >
                        {MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.label}</option>
                        ))}
                    </select>
                    
                    <button
                        onClick={handleSubmit}
                        disabled={!prompt || isLoading}
                        className={`w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-2 rounded-lg font-medium transition-all ${
                            !prompt || isLoading
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white shadow-lg shadow-brand-500/25'
                        }`}
                    >
                        <span>Optimize Edit</span>
                        {isLoading ? (
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <Sparkles size={16} />
                        )}
                    </button>
                </div>
             </div>
        </div>
        <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload} 
            accept="image/*" 
            className="hidden" 
        />
    </div>
  );
};

export default ImageEditor;