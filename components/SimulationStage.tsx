import React, { useEffect, useRef } from 'react';
import { Step, Language } from '../types';
import { 
  drawSynthesis, 
  drawConcentration, 
  drawCycling, 
  drawDistribution, 
  drawColonization 
} from '../services/canvasEngine';

interface SimulationStageProps {
  step: Step;
  lang: Language;
  color: string;
  factor: number;
  secondaryFactor?: number;
  tertiaryFactor?: number;
  isSidebarVisible: boolean;
}

const SimulationStage: React.FC<SimulationStageProps> = ({ step, lang, color, factor, secondaryFactor, tertiaryFactor, isSidebarVisible }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth - (isSidebarVisible ? 384 : 0); 
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    let frame = 0;
    const animate = () => {
      frame++;

      switch (step) {
        case Step.Synthesis:
          drawSynthesis(ctx, canvas.width, canvas.height, frame, factor, secondaryFactor ?? 5, tertiaryFactor ?? 20, lang);
          break;
        case Step.Concentration:
          drawConcentration(ctx, canvas.width, canvas.height, frame, factor, lang);
          break;
        case Step.Cycling:
          drawCycling(ctx, canvas.width, canvas.height, frame, factor, secondaryFactor ?? 6, lang);
          break;
        case Step.Distribution:
          drawDistribution(ctx, canvas.width, canvas.height, frame, factor, lang);
          break;
        case Step.Colonization:
          // Fixed: Added secondaryFactor ?? 20 as the 6th argument to match the signature:
          // drawColonization(ctx, w, h, frame, vitality, selectivity, lang)
          drawColonization(ctx, canvas.width, canvas.height, frame, factor, secondaryFactor ?? 20, lang);
          break;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [step, lang, color, factor, secondaryFactor, tertiaryFactor, isSidebarVisible]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full transition-all duration-300"
      style={{ filter: 'contrast(1.1) brightness(0.95)' }}
    />
  );
};

export default SimulationStage;