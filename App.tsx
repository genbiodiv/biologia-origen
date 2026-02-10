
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
  const [isSidebarVisible, setIsSidebarVisible] = useState(window.innerWidth > 1024);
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
    // Automatically close sidebar on small screens when changing steps to focus on simulation
    if (window.innerWidth <= 768 && view === 'simulation') {
       setIsSidebarVisible(false);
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
      nextFactors[currentStep.toString() + '_3'] = (activeStepInfo.tertiaryIdealFactor || 20); // Fallback for reset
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#050505] text-zinc-100 font-sans">
      <div className="flex-1 relative overflow-hidden">
        <SimulationStage 
          step={currentStep} 
          lang={lang}
          color={activeStepInfo.color} 
          factor={factors[currentStep.toString()]} 
          secondaryFactor={factors[currentStep.toString() + '_2']}
          tertiaryFactor={factors[currentStep.toString() + '_3']}
          isSidebarVisible={window.innerWidth > 768 && isSidebarVisible}
        />
        
        {/* Navigation Overlay */}
        <div className="absolute top-4 md:top-6 left-4 right-4 md:left-6 md:right-6 z-50 flex justify-between items-start pointer-events-none">
          <button 
            onClick={() => setView('intro')}
            className="pointer-events-auto px-4 py-2.5 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 text-zinc-400 hover:text-white transition-all font-bold text-[10px] uppercase tracking-[0.2em] shadow-2xl flex items-center gap-2"
          >
            <i className="fa-solid fa-house"></i>
            <span className="hidden sm:inline">{lang === 'es' ? 'Menú Principal' : 'Main Menu'}</span>
          </button>

          <div className="flex gap-2 pointer-events-auto">
            <button 
              onClick={toggleLang}
              className="px-4 py-2.5 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 text-zinc-300 hover:text-orange-500 transition-all font-bold text-[10px] uppercase tracking-[0.2em] shadow-2xl"
            >
              {UI_TRANSLATIONS.language[lang]}
            </button>

            <button 
              onClick={() => setIsSidebarVisible(!isSidebarVisible)}
              className={`px-4 py-2.5 rounded-2xl backdrop-blur-xl border transition-all shadow-2xl flex items-center gap-2 font-bold text-[10px] uppercase tracking-[0.2em] ${isSidebarVisible ? 'bg-orange-500 border-orange-400 text-zinc-950' : 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-orange-500'}`}
              title={isSidebarVisible ? UI_TRANSLATIONS.hideSidebar[lang] : UI_TRANSLATIONS.showSidebar[lang]}
            >
              <i className={`fa-solid ${isSidebarVisible ? 'fa-xmark' : 'fa-sliders'}`}></i>
              <span className="hidden sm:inline">
                {isSidebarVisible ? (lang === 'es' ? 'Cerrar' : 'Close') : (lang === 'es' ? 'Variables' : 'Variables')}
              </span>
            </button>
          </div>
        </div>

        {/* Timeline Navigation */}
        <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-40 w-full max-w-[95vw] sm:max-w-md">
           <div className="bg-zinc-900/90 backdrop-blur-2xl p-3 rounded-[2rem] border border-zinc-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-2 pointer-events-auto">
              <button 
                onClick={handlePrev} 
                disabled={currentStep === 1} 
                className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all ${currentStep === 1 ? 'text-zinc-800' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white active:scale-90'}`}
              >
                <i className="fa-solid fa-arrow-left"></i>
              </button>
              
              <div className="flex-1 px-4 flex flex-col items-center">
                <div className="flex gap-1.5 md:gap-2.5">
                  {STEPS.map(s => (
                    <button 
                        key={s.id} 
                        onClick={() => setCurrentStep(s.id)} 
                        className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${s.id === currentStep ? 'bg-orange-500 scale-125 shadow-[0_0_10px_rgba(249,115,22,0.5)]' : 'bg-zinc-700 hover:bg-zinc-500'}`} 
                        title={s.title[lang]}
                    />
                  ))}
                </div>
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-zinc-600 mt-2 whitespace-nowrap">
                  {lang === 'es' ? 'Línea de Tiempo' : 'Evolution Timeline'}
                </span>
              </div>
              
              <button 
                onClick={handleNext} 
                disabled={currentStep === STEPS.length} 
                className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all ${currentStep === STEPS.length ? 'text-zinc-800' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white active:scale-90'}`}
              >
                <i className="fa-solid fa-arrow-right"></i>
              </button>
           </div>
        </div>
      </div>
      
      {/* Mobile Backdrop */}
      {isSidebarVisible && window.innerWidth <= 768 && (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[55] animate-in fade-in duration-300" 
            onClick={() => setIsSidebarVisible(false)}
        />
      )}

      {/* Sidebar / Drawer */}
      <div className={`
        fixed md:relative top-0 right-0 h-full z-[60] md:z-20 transition-all duration-500 ease-out
        ${isSidebarVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 md:hidden'}
        w-full sm:w-[400px] lg:w-[450px]
      `}>
        <Sidebar 
          info={activeStepInfo} 
          lang={lang}
          factors={factors}
          onFactorChange={handleFactorChange}
          onReset={handleReset}
          onApplyIdeal={handleApplyIdeal}
          onClose={() => setIsSidebarVisible(false)}
        />
      </div>
    </div>
  );
};

export default App;
