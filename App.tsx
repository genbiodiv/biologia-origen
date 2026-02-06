
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Step, SimulationFactors, Language } from './types';
import { STEPS, UI_TRANSLATIONS } from './constants';
import Sidebar from './components/Sidebar';
import SimulationStage from './components/SimulationStage';
import IntroPage from './components/IntroPage';
import TechnicalDetails from './components/TechnicalDetails';
import { clearParticles } from './services/canvasEngine';

type View = 'intro' | 'simulation' | 'tech';

const App: React.FC = () => {
  const [view, setView] = useState<View>('intro');
  const [currentStep, setCurrentStep] = useState<Step>(Step.Synthesis);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [lang, setLang] = useState<Language>('es');
  
  const [factors, setFactors] = useState<SimulationFactors>(() => {
    const initial: SimulationFactors = {};
    STEPS.forEach(s => {
      initial[s.id.toString()] = (s.factorMin + s.factorMax) / 2;
      if (s.secondaryFactorLabel) {
        initial[s.id.toString() + '_2'] = (s.secondaryFactorMin! + s.secondaryFactorMax!) / 2;
      }
      if (s.tertiaryFactorLabel) {
        initial[s.id.toString() + '_3'] = (s.tertiaryFactorMin! + s.tertiaryFactorMax!) / 2;
      }
    });
    return initial;
  });

  const activeStepInfo = useMemo(() => 
    STEPS.find(s => s.id === currentStep) || STEPS[0]
  , [currentStep]);

  useEffect(() => {
    if (view === 'simulation') {
      clearParticles();
    }
  }, [currentStep, view]);

  const handleNext = useCallback(() => {
    setCurrentStep(prev => (prev < STEPS.length ? prev + 1 : prev));
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentStep(prev => (prev > 1 ? prev - 1 : prev));
  }, []);

  const handleFactorChange = (val: number, type: 'primary' | 'secondary' | 'tertiary' = 'primary') => {
    let suffix = '';
    if (type === 'secondary') suffix = '_2';
    if (type === 'tertiary') suffix = '_3';
    
    const key = `${currentStep}${suffix}`;
    setFactors(prev => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    const nextFactors = { ...factors };
    nextFactors[currentStep.toString()] = (activeStepInfo.factorMin + activeStepInfo.factorMax) / 2;
    if (activeStepInfo.secondaryFactorLabel) {
      nextFactors[currentStep.toString() + '_2'] = (activeStepInfo.secondaryFactorMin! + activeStepInfo.secondaryFactorMax!) / 2;
    }
    if (activeStepInfo.tertiaryFactorLabel) {
      nextFactors[currentStep.toString() + '_3'] = (activeStepInfo.tertiaryFactorMin! + activeStepInfo.tertiaryFactorMax!) / 2;
    }
    setFactors(nextFactors);
    clearParticles();
  };

  const handleApplyIdeal = () => {
    const nextFactors = { ...factors };
    nextFactors[currentStep.toString()] = activeStepInfo.idealFactor;
    if (activeStepInfo.secondaryFactorLabel) {
      nextFactors[currentStep.toString() + '_2'] = activeStepInfo.secondaryIdealFactor!;
    }
    if (activeStepInfo.tertiaryFactorLabel) {
      nextFactors[currentStep.toString() + '_3'] = activeStepInfo.tertiaryIdealFactor!;
    }
    setFactors(nextFactors);
    clearParticles();
  };

  const toggleLang = () => {
    setLang(prev => prev === 'en' ? 'es' : 'en');
  };

  if (view === 'intro') {
    return (
      <IntroPage 
        onStart={() => setView('simulation')} 
        onShowTech={() => setView('tech')}
        lang={lang} 
        onToggleLang={toggleLang} 
      />
    );
  }

  if (view === 'tech') {
    return (
      <TechnicalDetails 
        onBack={() => setView('intro')} 
        lang={lang} 
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 selection:bg-orange-500/30 font-sans">
      <div className="flex-1 relative overflow-hidden">
        <SimulationStage 
          step={currentStep} 
          lang={lang}
          color={activeStepInfo.color} 
          factor={factors[currentStep.toString()]} 
          secondaryFactor={factors[currentStep.toString() + '_2']}
          tertiaryFactor={factors[currentStep.toString() + '_3']}
          isSidebarVisible={isSidebarVisible}
        />
        
        <div className="absolute top-6 right-6 z-50 flex gap-3 pointer-events-auto">
          <button 
            onClick={() => setView('intro')}
            className="px-4 py-2 rounded-full bg-zinc-900/80 backdrop-blur-md border border-zinc-700/50 text-zinc-400 hover:text-white transition-all font-bold text-[10px] uppercase tracking-widest shadow-xl"
          >
            <i className="fa-solid fa-house mr-2"></i>
            {lang === 'es' ? 'Inicio' : 'Home'}
          </button>

          <button 
            onClick={toggleLang}
            className="px-4 py-2 rounded-full bg-zinc-900/80 backdrop-blur-md border border-zinc-700/50 text-zinc-300 hover:text-orange-500 hover:bg-zinc-800 transition-all font-bold text-xs shadow-xl uppercase tracking-widest"
          >
            {UI_TRANSLATIONS.language[lang]}
          </button>

          <button 
            onClick={() => setIsSidebarVisible(!isSidebarVisible)}
            className="p-3 rounded-full bg-zinc-900/80 backdrop-blur-md border border-zinc-700/50 text-zinc-300 hover:text-orange-500 hover:bg-zinc-800 transition-all shadow-xl"
            title={isSidebarVisible ? UI_TRANSLATIONS.hideSidebar[lang] : UI_TRANSLATIONS.showSidebar[lang]}
          >
            <i className={`fa-solid ${isSidebarVisible ? 'fa-indent' : 'fa-outdent'} text-lg`}></i>
          </button>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-zinc-900/90 backdrop-blur-xl p-2 rounded-2xl border border-zinc-700/50 shadow-2xl pointer-events-auto">
          <button onClick={handlePrev} disabled={currentStep === 1} className={`p-4 rounded-xl transition-all ${currentStep === 1 ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-300 hover:bg-zinc-800 active:scale-95'}`}>
            <i className="fa-solid fa-chevron-left text-xl"></i>
          </button>
          <div className="h-10 w-[1px] bg-zinc-700" />
          <div className="px-6 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500 mb-1">{UI_TRANSLATIONS.stepSelection[lang]}</span>
            <div className="flex gap-1">
              {STEPS.map(s => (
                <button key={s.id} onClick={() => setCurrentStep(s.id)} className={`w-3 h-3 rounded-full transition-all ${s.id === currentStep ? 'bg-orange-500 scale-125' : 'bg-zinc-600 hover:bg-zinc-400'}`} />
              ))}
            </div>
          </div>
          <div className="h-10 w-[1px] bg-zinc-700" />
          <button onClick={handleNext} disabled={currentStep === STEPS.length} className={`p-4 rounded-xl transition-all ${currentStep === STEPS.length ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-300 hover:bg-zinc-800 active:scale-95'}`}>
            <i className="fa-solid fa-chevron-right text-xl"></i>
          </button>
        </div>
      </div>
      
      {isSidebarVisible && (
        <Sidebar 
          info={activeStepInfo} 
          lang={lang}
          factors={factors}
          onFactorChange={handleFactorChange}
          onReset={handleReset}
          onApplyIdeal={handleApplyIdeal}
        />
      )}
    </div>
  );
};

export default App;
