
import React from 'react';
import { Language } from '../types';

interface IntroPageProps {
  onStart: () => void;
  onShowTech: () => void;
  lang: Language;
  onToggleLang: () => void;
}

const IntroPage: React.FC<IntroPageProps> = ({ onStart, onShowTech, lang, onToggleLang }) => {
  const content = {
    es: {
      title: "Orígenes Prebióticos",
      subtitle: "La Hipótesis de las Aguas Termales",
      purposeTitle: "Propósito Educativo",
      purpose: "Esta simulación interactiva explora los procesos químicos y ambientales que pudieron dar lugar a la vida en la Tierra primitiva. A diferencia de las teorías de fuentes hidrotermales marinas, aquí examinamos el potencial de campos geotérmicos terrestres, donde los ciclos de humedad y sequía impulsan la complejidad molecular.",
      dynamicsTitle: "Dinámica de la Simulación",
      dynamics: "Acompañarás el proceso a través de 5 etapas críticas, desde la llegada de materia orgánica espacial hasta la colonización de los océanos. Podrás manipular variables ambientales (Drivers) para observar cómo afectan la formación y estabilidad de las protocélulas.",
      sourcesTitle: "Fuentes Científicas",
      article: "Artículo: The Hot Spring Hypothesis for an Origin of Life (Deamer et al., 2019)",
      video: "Vídeo Ilustrativo: La Hipótesis de Bruce Damer",
      button: "Iniciar Simulación",
      techButton: "Detalles Técnicos",
      credits: "Basado en la investigación de David Deamer & Bruce Damer. Agregado por Rafik Neme en la Universidad del Norte utilizando Google AI Studio."
    },
    en: {
      title: "Prebiotic Origins",
      subtitle: "The Hot Spring Hypothesis",
      purposeTitle: "Educational Purpose",
      purpose: "This interactive simulation explores the chemical and environmental processes that may have led to life on early Earth. Unlike deep-sea vent theories, we examine the potential of terrestrial geothermal fields, where wet-dry cycles drive molecular complexity.",
      dynamicsTitle: "Simulation Dynamics",
      dynamics: "You will follow the process through 5 critical stages, from the arrival of space-borne organic matter to ocean colonization. You can manipulate environmental variables (Drivers) to observe how they affect protocell formation and stability.",
      sourcesTitle: "Scientific Sources",
      article: "Article: The Hot Spring Hypothesis for an Origin of Life (Deamer et al., 2019)",
      video: "Illustrative Video: Bruce Damer's Hypothesis",
      button: "Start Simulation",
      techButton: "Technical Details",
      credits: "Based on the research by David Deamer & Bruce Damer. Added by Rafik Neme at Universidad del Norte using Google AI Studio."
    }
  };

  const current = content[lang];

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-200 flex flex-col items-center justify-center p-6 md:p-12 relative overflow-hidden font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px]"></div>

      <div className="max-w-4xl w-full z-10 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 md:p-12 shadow-2xl">
        <div className="flex justify-between items-start mb-12">
          <div>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-2 tracking-tight">
              {current.title}
            </h1>
            <p className="text-orange-500 font-bold tracking-widest uppercase text-xs md:text-sm">
              {current.subtitle}
            </p>
          </div>
          <button 
            onClick={onToggleLang}
            className="px-4 py-2 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white transition-all text-xs font-bold uppercase tracking-widest"
          >
            {lang === 'es' ? 'English' : 'Español'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div className="space-y-4">
            <h3 className="text-zinc-100 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
              <i className="fa-solid fa-microscope text-orange-500"></i>
              {current.purposeTitle}
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              {current.purpose}
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-zinc-100 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
              <i className="fa-solid fa-gears text-orange-500"></i>
              {current.dynamicsTitle}
            </h3>
            <p className="text-zinc-400 leading-relaxed">
              {current.dynamics}
            </p>
          </div>
        </div>

        <div className="bg-zinc-950/50 border border-zinc-800 rounded-2xl p-6 mb-12">
          <h3 className="text-zinc-100 font-bold uppercase tracking-widest text-[10px] mb-4 flex items-center gap-2">
            <i className="fa-solid fa-book-open text-orange-500"></i>
            {current.sourcesTitle}
          </h3>
          <div className="space-y-3">
            <a 
              href="https://www.liebertpub.com/doi/10.1089/ast.2019.2045" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-zinc-400 hover:text-orange-400 transition-colors text-sm group"
            >
              <i className="fa-solid fa-arrow-up-right-from-square text-xs opacity-50 group-hover:opacity-100"></i>
              {current.article}
            </a>
            <a 
              href="https://www.youtube.com/watch?v=6qiW4aUqtvA" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-zinc-400 hover:text-orange-400 transition-colors text-sm group"
            >
              <i className="fa-brands fa-youtube text-xs opacity-50 group-hover:opacity-100"></i>
              {current.video}
            </a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button 
            onClick={onStart}
            className="group relative w-full md:w-auto px-12 py-5 rounded-2xl bg-orange-500 text-zinc-950 font-black text-lg uppercase tracking-[0.2em] hover:bg-orange-400 transition-all active:scale-95 overflow-hidden shadow-[0_0_40px_rgba(249,115,22,0.3)]"
          >
            <span className="relative z-10">{current.button}</span>
            <div className="absolute inset-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-[30deg]"></div>
          </button>
          
          <button 
            onClick={onShowTech}
            className="w-full md:w-auto px-8 py-5 rounded-2xl bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-widest hover:bg-zinc-700 hover:text-white border border-zinc-700 transition-all"
          >
            {current.techButton}
          </button>
        </div>
      </div>
      
      <div className="mt-8 max-w-2xl text-center text-zinc-600 text-[10px] uppercase tracking-widest font-medium leading-relaxed">
        {current.credits}
      </div>
    </div>
  );
};

export default IntroPage;
