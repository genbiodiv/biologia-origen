import React from 'react';
import { StepInfo, SimulationFactors, Language } from '../types';
import { UI_TRANSLATIONS } from '../constants';

interface SidebarProps {
  info: StepInfo;
  lang: Language;
  factors: SimulationFactors;
  onFactorChange: (val: number, type: 'primary' | 'secondary' | 'tertiary') => void;
  onReset: () => void;
  onApplyIdeal: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ info, lang, factors, onFactorChange, onReset, onApplyIdeal }) => {
  const primaryVal = factors[info.id.toString()];
  const secondaryVal = factors[info.id.toString() + '_2'];
  const tertiaryVal = factors[info.id.toString() + '_3'];

  return (
    <div className="w-96 bg-zinc-900 border-l border-zinc-800 flex flex-col h-full shadow-2xl z-20">
      <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
        <div className="inline-block px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-xs font-bold uppercase tracking-widest mb-4">
          {UI_TRANSLATIONS.phases[lang]}
        </div>
        
        <h2 className="text-3xl font-black mb-6 leading-tight">
          {info.title[lang]}
        </h2>
        
        <div className="space-y-6 text-zinc-400 leading-relaxed text-lg mb-12">
          {info.fullDesc[lang].split('. ').map((sentence, idx) => (
            <p key={idx} className="mb-2">
              {sentence}{sentence.endsWith('.') ? '' : '.'}
            </p>
          ))}
        </div>

        {/* Driver Section Integrated in Sidebar */}
        <div className="mt-10 pt-10 border-t border-zinc-800">
           <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
                 <i className="fa-solid fa-sliders"></i>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300">{UI_TRANSLATIONS.drivers[lang]}</h3>
           </div>

           <div className="space-y-8">
             {/* Primary Factor */}
             <div>
               <div className="flex justify-between items-end mb-3">
                 <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                   {info.factorLabel[lang]}
                 </label>
                 <span className="text-xs font-mono text-orange-400 font-bold">{primaryVal.toFixed(0)}</span>
               </div>
               <input 
                 type="range"
                 min={info.factorMin}
                 max={info.factorMax}
                 step={1}
                 value={primaryVal}
                 onChange={(e) => onFactorChange(parseFloat(e.target.value), 'primary')}
                 className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
               />
               <div className="flex justify-between items-center text-[10px] text-zinc-600 mt-2 font-mono">
                 <span>{info.factorMin}</span>
                 <span>{info.factorMax}</span>
               </div>
             </div>

             {/* Secondary Factor */}
             {info.secondaryFactorLabel && (
               <div>
                 <div className="flex justify-between items-end mb-3">
                   <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                     {info.secondaryFactorLabel[lang]}
                   </label>
                   <span className="text-xs font-mono text-orange-400 font-bold">{secondaryVal.toFixed(0)}</span>
                 </div>
                 <input 
                   type="range"
                   min={info.secondaryFactorMin}
                   max={info.secondaryFactorMax}
                   step={1}
                   value={secondaryVal}
                   onChange={(e) => onFactorChange(parseFloat(e.target.value), 'secondary')}
                   className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
                 />
                 <div className="flex justify-between items-center text-[10px] text-zinc-600 mt-2 font-mono">
                   <span>{info.secondaryFactorMin}</span>
                   <span>{info.secondaryFactorMax}</span>
                 </div>
               </div>
             )}

             {/* Tertiary Factor */}
             {info.tertiaryFactorLabel && (
               <div>
                 <div className="flex justify-between items-end mb-3">
                   <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                     {info.tertiaryFactorLabel[lang]}
                   </label>
                   <span className="text-xs font-mono text-orange-400 font-bold">{tertiaryVal.toFixed(0)}</span>
                 </div>
                 <input 
                   type="range"
                   min={info.tertiaryFactorMin}
                   max={info.tertiaryFactorMax}
                   step={1}
                   value={tertiaryVal}
                   onChange={(e) => onFactorChange(parseFloat(e.target.value), 'tertiary')}
                   className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
                 />
                 <div className="flex justify-between items-center text-[10px] text-zinc-600 mt-2 font-mono">
                   <span>{info.tertiaryFactorMin}</span>
                   <span>{info.tertiaryFactorMax}</span>
                 </div>
               </div>
             )}
           </div>

           <div className="grid grid-cols-2 gap-3 mt-10">
              <button 
                onClick={onReset}
                className="text-xs font-bold uppercase py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 border border-zinc-700 transition-all active:scale-95"
              >
                {UI_TRANSLATIONS.reset[lang]}
              </button>
              <button 
                onClick={onApplyIdeal}
                className="text-xs font-bold uppercase py-3 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 transition-all active:scale-95"
              >
                {UI_TRANSLATIONS.ideal[lang]}
              </button>
           </div>
        </div>
      </div>

      <div className="p-8 border-t border-zinc-800 bg-zinc-900/50">
        <div className="flex justify-between items-center text-xs font-medium text-zinc-500 uppercase tracking-widest">
          <span>{UI_TRANSLATIONS.interactive[lang]}</span>
          <span>v1.0.4</span>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #3f3f46;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #52525b;
        }
      `}</style>
    </div>
  );
};

export default Sidebar;