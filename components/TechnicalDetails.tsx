
import React from 'react';
import { Language } from '../types';

interface TechnicalDetailsProps {
  onBack: () => void;
  lang: Language;
}

const TechnicalDetails: React.FC<TechnicalDetailsProps> = ({ onBack, lang }) => {
  const content = {
    es: {
      title: "Arquitectura Técnica",
      back: "Volver",
      engineTitle: "Motor Gráfico (Canvas 2D)",
      engineDesc: "La simulación utiliza la API de Canvas 2D de HTML5 operando a 60 FPS mediante requestAnimationFrame. No se utilizan motores externos de física para garantizar la ligereza y precisión en la manipulación de estados químicos.",
      physicsTitle: "Física de Partículas (ExtendedParticle)",
      physicsDesc: "Cada entidad en el sistema hereda de una interfaz de partícula extendida que gestiona vectores de velocidad, ciclos de vida (decay), y estados de enlace covalente simulados para la etapa de concentración.",
      logicTitle: "Lógica Prebiótica",
      logicDesc: "El sistema implementa algoritmos de agrupamiento espacial (Spatial Binning) para detectar colisiones y formación de membranas. La etapa 4 utiliza una lógica de nichos químicos basada en firmas de color, simulando selección ambiental darwiniana.",
      terrainTitle: "Generación de Terreno",
      terrainDesc: "Los relieves volcánicos se generan dinámicamente mediante la suma de funciones Gaussianas y ruido trigonométrico, permitiendo calderas y valles realistas que interactúan con las partículas orgánicas.",
      techStack: "Stack Tecnológico: React 19, TypeScript, Tailwind CSS, Google AI Studio."
    },
    en: {
      title: "Technical Architecture",
      back: "Back",
      engineTitle: "Graphics Engine (Canvas 2D)",
      engineDesc: "The simulation uses the HTML5 Canvas 2D API operating at 60 FPS via requestAnimationFrame. No external physics engines are used to ensure lightweight performance and precision in chemical state manipulation.",
      physicsTitle: "Particle Physics (ExtendedParticle)",
      physicsDesc: "Each entity in the system inherits from an extended particle interface managing velocity vectors, life cycles (decay), and simulated covalent bond states for the concentration stage.",
      logicTitle: "Prebiotic Logic",
      logicDesc: "The system implements spatial binning algorithms to detect collisions and membrane formation. Stage 4 uses chemical niche logic based on color signatures, simulating Darwinian environmental selection.",
      terrainTitle: "Terrain Generation",
      terrainDesc: "Volcanic reliefs are dynamically generated through the summation of Gaussian functions and trigonometric noise, allowing for realistic calderas and valleys that interact with organic particles.",
      techStack: "Tech Stack: React 19, TypeScript, Tailwind CSS, Google AI Studio."
    }
  };

  const current = content[lang];

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-200 flex flex-col items-center p-6 md:p-12 relative overflow-y-auto font-sans custom-scrollbar">
      <div className="max-w-5xl w-full z-10 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 md:p-12 shadow-2xl">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
            {current.title}
          </h1>
          <button 
            onClick={onBack}
            className="px-6 py-2 rounded-full bg-orange-500 text-zinc-950 font-black text-xs uppercase tracking-widest hover:bg-orange-400 transition-all"
          >
            {current.back}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Section title={current.engineTitle} desc={current.engineDesc} icon="fa-display" />
          <Section title={current.physicsTitle} desc={current.physicsDesc} icon="fa-atom" />
          <Section title={current.logicTitle} desc={current.logicDesc} icon="fa-code-branch" />
          <Section title={current.terrainTitle} desc={current.terrainDesc} icon="fa-mountain-sun" />
        </div>

        <div className="border-t border-zinc-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            {current.techStack}
          </p>
          <div className="flex gap-4">
             <i className="fa-brands fa-react text-zinc-700 text-2xl"></i>
             <i className="fa-brands fa-js text-zinc-700 text-2xl"></i>
             <i className="fa-solid fa-microchip text-zinc-700 text-2xl"></i>
          </div>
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
      `}</style>
    </div>
  );
};

const Section: React.FC<{title: string, desc: string, icon: string}> = ({ title, desc, icon }) => (
  <div className="bg-zinc-950/40 border border-zinc-800/50 rounded-2xl p-6 hover:border-orange-500/30 transition-all group">
    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-orange-500 mb-4 group-hover:scale-110 transition-transform">
      <i className={`fa-solid ${icon}`}></i>
    </div>
    <h3 className="text-zinc-100 font-bold uppercase tracking-wider text-sm mb-3">{title}</h3>
    <p className="text-zinc-500 text-sm leading-relaxed">{desc}</p>
  </div>
);

export default TechnicalDetails;
