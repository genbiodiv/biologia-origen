
import React, { useState, useEffect } from 'react';
import { StepInfo, SimulationFactors, Language } from '../types';
import { UI_TRANSLATIONS } from '../constants';

interface SidebarProps {
  info: StepInfo;
  lang: Language;
  factors: SimulationFactors;
  onFactorChange: (val: number, type: 'primary' | 'secondary' | 'tertiary') => void;
  onReset: () => void;
  onApplyIdeal: () => void;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ info, lang, factors, onFactorChange, onReset, onApplyIdeal, onClose }) => {
  const [showFullInfo, setShowFullInfo] = useState(false);
  const primaryVal = factors[info.id.toString()];
  const secondaryVal = factors[info.id.toString() + '_2'];
  const tertiaryVal = factors[info.id.toString() + '_3'];

  // Reset collapse state when step changes to keep it "stored" by default
  useEffect(() => {
    setShowFullInfo(false);
  }, [info.id]);

  return (
    <div className="w-full h-full bg-zinc-900 border-l border-zinc-800 flex flex-col shadow-2xl overflow-hidden">
      {/* Sidebar Header */}
      <div className="flex justify-between items-center p-6 border-b border-zinc-800 bg-zinc-950/30">
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500 mb-1">
            {UI_TRANSLATIONS.phases[lang]} {info.id}/5
          </span>
          <h2 className="text-xl font-black text-white leading-tight">
            {info.title[lang]}
          </h2>
        </div>
        <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white transition-colors">
          <i className="fa-solid fa-xmark text-xl"></i>
        </button>
      </div>

      <div className="p-6 md:p-8 flex-1 overflow-y-auto custom-scrollbar">
        {/* Collapsible Info Section: "The Stored Text" */}
        <div className="mb-8 p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
           <div className="mb-3">
              <p className="text-sm text-zinc-300 font-medium leading-relaxed">
                {info.shortDesc[lang]}
              </p>
           </div>
           
           <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showFullInfo ? 'max-h-[1000px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
              <div className="space-y-4 text-zinc-400 leading-relaxed text-sm border-t border-zinc-800/50 pt-4">
                {info.fullDesc[lang].split('. ').map((sentence, idx) => (
                  <p key={idx}>
                    {sentence}{sentence.endsWith('.') ? '' : '.'}
                  </p>
                ))}
              </div>
           </div>
           
           <button 
             onClick={() => setShowFullInfo(!showFullInfo)}
             className="mt-2 w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-zinc-800/50 text-orange-500 text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 hover:text-orange-400 transition-all border border-transparent hover:border-orange-500/20"
           >
             <i className={`fa-solid ${showFullInfo ? 'fa-chevron-up' : 'fa-book-open'} text-[10px]`}></i>
             {showFullInfo 
                ? (lang === 'es' ? 'Cerrar Detalles' : 'Close Details') 
                : (lang === 'es' ? 'Ver Contexto Científico' : 'Read Scientific Context')}
           </button>
        </div>

        {/* Driver Section */}
        <div className="space-y-8">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 text-xs">
                 <i className="fa-solid fa-sliders"></i>
              </div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">{UI_TRANSLATIONS.drivers[lang]}</h3>
           </div>

           <div className="space-y-8">
             {/* Primary Factor */}
             <div className="group">
               <div className="flex justify-between items-end mb-3">
                 <label className="text-[10px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors uppercase tracking-wider">
                   {info.factorLabel[lang]}
                 </label>
                 <span className="text-xs font-mono text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded">{primaryVal.toFixed(0)}</span>
               </div>
               <input 
                 type="range"
                 min={info.factorMin}
                 max={info.factorMax}
                 step={1}
                 value={primaryVal}
                 onChange={(e) => onFactorChange(parseFloat(e.target.value), 'primary')}
                 className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500 hover:accent-orange-400 transition-all"
               />
               <div className="flex justify-between items-center text-[9px] text-zinc-600 mt-2 font-mono uppercase tracking-tighter">
                 <span>Min: {info.factorMin}</span>
                 <span>Max: {info.factorMax}</span>
               </div>
             </div>

             {/* Secondary Factor */}
             {info.secondaryFactorLabel && (
               <div className="group">
                 <div className="flex justify-between items-end mb-3">
                   <label className="text-[10px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors uppercase tracking-wider">
                     {info.secondaryFactorLabel[lang]}
                   </label>
                   <span className="text-xs font-mono text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded">{secondaryVal.toFixed(0)}</span>
                 </div>
                 <input 
                   type="range"
                   min={info.secondaryFactorMin}
                   max={info.secondaryFactorMax}
                   step={1}
                   value={secondaryVal}
                   onChange={(e) => onFactorChange(parseFloat(e.target.value), 'secondary')}
                   className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500 hover:accent-orange-400 transition-all"
                 />
                 <div className="flex justify-between items-center text-[9px] text-zinc-600 mt-2 font-mono uppercase tracking-tighter">
                   <span>Min: {info.secondaryFactorMin}</span>
                   <span>Max: {info.secondaryFactorMax}</span>
                 </div>
               </div>
             )}

             {/* Tertiary Factor */}
             {info.tertiaryFactorLabel && (
               <div className="group">
                 <div className="flex justify-between items-end mb-3">
                   <label className="text-[10px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors uppercase tracking-wider">
                     {info.tertiaryFactorLabel[lang]}
                   </label>
                   <span className="text-xs font-mono text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded">{tertiaryVal.toFixed(0)}</span>
                 </div>
                 <input 
                   type="range"
                   min={info.tertiaryFactorMin}
                   max={info.tertiaryFactorMax}
                   step={1}
                   value={tertiaryVal}
                   onChange={(e) => onFactorChange(parseFloat(e.target.value), 'tertiary')}
                   className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500 hover:accent-orange-400 transition-all"
                 />
                 <div className="flex justify-between items-center text-[9px] text-zinc-600 mt-2 font-mono uppercase tracking-tighter">
                   <span>Min: {info.tertiaryFactorMin}</span>
                   <span>Max: {info.tertiaryFactorMax}</span>
                 </div>
               </div>
             )}
           </div>

           <div className="grid grid-cols-2 gap-3 mt-10">
              <button 
                onClick={onReset}
                className="text-[10px] font-bold uppercase py-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 border border-zinc-700 transition-all active:scale-95 shadow-lg"
              >
                {UI_TRANSLATIONS.reset[lang]}
              </button>
              <button 
                onClick={onApplyIdeal}
                className="text-[10px] font-bold uppercase py-4 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 transition-all active:scale-95 shadow-lg shadow-orange-500/5"
              >
                {UI_TRANSLATIONS.ideal[lang]}
              </button>
           </div>
        </div>
      </div>

      <div className="p-6 border-t border-zinc-800 bg-zinc-950/20">
        <div className="flex justify-between items-center text-[9px] font-medium text-zinc-600 uppercase tracking-[0.2em]">
          <span>{UI_TRANSLATIONS.interactive[lang]}</span>
          <span>Uninorte • AI Studio</span>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
      `}</style>
    </div>
  );
};

export default Sidebar;
