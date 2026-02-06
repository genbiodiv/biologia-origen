export enum Step {
  Synthesis = 1,
  Concentration = 2,
  Cycling = 3,
  Distribution = 4,
  Colonization = 5
}

export type Language = 'en' | 'es';

export interface StepInfo {
  id: Step;
  title: { en: string; es: string };
  shortDesc: { en: string; es: string };
  fullDesc: { en: string; es: string };
  color: string;
  factorLabel: { en: string; es: string };
  factorMin: number;
  factorMax: number;
  idealFactor: number;
  secondaryFactorLabel?: { en: string; es: string };
  secondaryFactorMin?: number;
  secondaryFactorMax?: number;
  secondaryIdealFactor?: number;
  tertiaryFactorLabel?: { en: string; es: string };
  tertiaryFactorMin?: number;
  tertiaryFactorMax?: number;
  tertiaryIdealFactor?: number;
}

export interface SimulationFactors {
  [key: string]: number;
}

export interface Particle {
  id?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  type?: 'organic' | 'mineral' | 'lipid' | 'polymer' | 'protocell' | 'vapor' | 'water' | 'protein' | 'nucleic' | 'carbo';
  shape?: 'circle' | 'square' | 'triangle';
  originalColor?: string;
  originalSize?: number;
  contents?: string[]; 
  dryTime?: number;
  stabilityTimer?: number;
  isBursting?: boolean;
}