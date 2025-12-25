
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useFlashlight } from './hooks/useFlashlight';
import { PRESET_PATTERNS } from './constants';
import { FlashPattern } from './types';
import { generateAIPattern } from './services/geminiService';

const App: React.FC = () => {
  const { isSupported, isOn, toggleTorch, initFlashlight } = useFlashlight();
  const [activePattern, setActivePattern] = useState<FlashPattern | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const blinkTimerRef = useRef<number | null>(null);
  const blinkIndexRef = useRef(0);

  const stopBlinking = useCallback(() => {
    if (blinkTimerRef.current) {
      clearTimeout(blinkTimerRef.current);
      blinkTimerRef.current = null;
    }
    setIsBlinking(false);
    toggleTorch(false);
  }, [toggleTorch]);

  const startBlinking = useCallback((pattern: FlashPattern) => {
    stopBlinking();
    setIsBlinking(true);
    blinkIndexRef.current = 0;

    const run = () => {
      const isCurrentlyOn = blinkIndexRef.current % 2 === 0;
      toggleTorch(isCurrentlyOn);

      const delay = pattern.sequence[blinkIndexRef.current % pattern.sequence.length];
      blinkIndexRef.current++;

      blinkTimerRef.current = window.setTimeout(run, delay);
    };

    run();
  }, [stopBlinking, toggleTorch]);

  const handlePatternClick = (pattern: FlashPattern) => {
    if (activePattern?.id === pattern.id && isBlinking) {
      stopBlinking();
      setActivePattern(null);
    } else {
      setActivePattern(pattern);
      startBlinking(pattern);
    }
  };

  const handleManualToggle = () => {
    stopBlinking();
    setActivePattern(null);
    toggleTorch(!isOn);
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    setErrorMsg(null);
    
    const result = await generateAIPattern(aiPrompt);
    if (result) {
      const newPattern: FlashPattern = {
        id: `ai-${Date.now()}`,
        name: result.name,
        description: result.description,
        sequence: result.sequence,
        icon: 'fa-wand-magic-sparkles',
        color: 'text-cyan-400'
      };
      setActivePattern(newPattern);
      startBlinking(newPattern);
      setAiPrompt('');
    } else {
      setErrorMsg("Failed to generate AI pattern. Try a different prompt.");
    }
    setIsAiLoading(false);
  };

  useEffect(() => {
    initFlashlight().then(supported => {
        if (!supported) setErrorMsg("Flashlight not supported on this device/browser.");
    });
  }, [initFlashlight]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col font-sans transition-all duration-300">
      
      {/* Header */}
      <header className="p-6 border-b border-gray-800 flex justify-between items-center bg-[#111] sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isBlinking || isOn ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,1)] animate-pulse' : 'bg-gray-600'}`}></div>
          <h1 className="text-xl font-bold tracking-tight">LUMINA FLASH</h1>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <i className="fa-solid fa-rotate-right"></i>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full p-6 space-y-8 pb-32">
        
        {/* Support Alert */}
        {isSupported === false && (
          <div className="bg-red-900/20 border border-red-500/50 p-4 rounded-xl text-red-200 text-sm flex gap-3">
            <i className="fa-solid fa-circle-exclamation mt-1"></i>
            <p>{errorMsg || "Your browser or device does not support flashlight control."}</p>
          </div>
        )}

        {/* Visualizer / Master Toggle */}
        <div className="flex flex-col items-center justify-center py-10">
          <div 
            className={`w-40 h-40 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 border-4 
            ${isOn || isBlinking ? 'border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.4)] bg-blue-500/10' : 'border-gray-800 bg-gray-900'}`}
            onClick={handleManualToggle}
          >
            <i className={`fa-solid fa-power-off text-5xl transition-all duration-300 ${isOn || isBlinking ? 'text-blue-400 scale-110' : 'text-gray-600'}`}></i>
          </div>
          <p className="mt-6 text-gray-500 font-medium tracking-widest uppercase text-xs">
            {isBlinking ? `Blinking: ${activePattern?.name}` : isOn ? 'Flashlight On' : 'Ready'}
          </p>
        </div>

        {/* Preset Themes Grid */}
        <section>
          <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-widest">Preset Themes</h2>
          <div className="grid grid-cols-2 gap-4">
            {PRESET_PATTERNS.map((pattern) => (
              <button
                key={pattern.id}
                onClick={() => handlePatternClick(pattern)}
                className={`p-4 rounded-2xl flex flex-col items-start gap-3 transition-all duration-200 border-2 text-left
                ${activePattern?.id === pattern.id && isBlinking 
                    ? 'bg-gray-800 border-blue-500 shadow-lg' 
                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'}`}
              >
                <div className={`p-3 rounded-xl bg-gray-800 ${pattern.color}`}>
                  <i className={`fa-solid ${pattern.icon} text-lg`}></i>
                </div>
                <div>
                  <div className="font-bold text-sm">{pattern.name}</div>
                  <div className="text-[10px] text-gray-500 leading-tight">{pattern.description}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* AI Custom Pattern */}
        <section className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <i className="fa-solid fa-wand-magic-sparkles text-cyan-400"></i>
            <h2 className="text-sm font-semibold text-gray-200 uppercase tracking-widest">AI Theme Designer</h2>
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g., Cyberpunk Party, Slow Breathing..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <button 
              onClick={handleAiGenerate}
              disabled={isAiLoading || !aiPrompt.trim()}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:text-gray-500 text-white px-5 rounded-xl transition-all flex items-center justify-center min-w-[3rem]"
            >
              {isAiLoading ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-bolt"></i>}
            </button>
          </div>
          <p className="mt-3 text-[11px] text-gray-500">Ask Gemini to create a unique rhythm based on any mood or scenario.</p>
        </section>

      </main>

      {/* Floating Control Bar */}
      {(isOn || isBlinking) && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-blue-600 p-4 rounded-2xl shadow-2xl flex items-center justify-between z-50 animate-bounce-in">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <i className="fa-solid fa-lightbulb text-white animate-pulse"></i>
            </div>
            <div>
              <p className="text-white font-bold text-sm">Active: {activePattern?.name || 'Manual'}</p>
              <p className="text-blue-100 text-xs">Light is currently visible</p>
            </div>
          </div>
          <button 
            onClick={stopBlinking}
            className="bg-white text-blue-600 font-bold px-6 py-2 rounded-xl text-sm active:scale-95 transition-transform"
          >
            STOP
          </button>
        </div>
      )}

      {/* Visual Indicator (Screen Flash) */}
      {(isOn || isBlinking) && (
        <div 
          className="fixed inset-0 pointer-events-none z-[60] mix-blend-screen opacity-10 transition-opacity duration-100"
          style={{ backgroundColor: activePattern ? (isOn ? 'white' : 'transparent') : (isOn ? 'white' : 'transparent') }}
        ></div>
      )}

      {/* Footer Branding */}
      <footer className="py-8 text-center text-gray-600 text-[10px] uppercase tracking-[0.2em]">
        Built with Gemini AI &middot; Flashlight Control Pro
      </footer>
    </div>
  );
};

export default App;
