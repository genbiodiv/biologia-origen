
import { Step, StepInfo } from './types';

export const STEPS: StepInfo[] = [
  {
    id: Step.Synthesis,
    title: {
      en: "Step 1: Synthesis & Accumulation",
      es: "Paso 1: Síntesis y Acumulación"
    },
    shortDesc: {
      en: "Organics arrive from space and accumulate in volcanic calderas.",
      es: "Los compuestos orgánicos llegan del espacio y se acumulan en calderas volcánicas."
    },
    fullDesc: {
      en: "Key organics synthesized in the Solar System's accretion disc fall to Earth as dust and meteorites. On volcanic land, these compounds roll down slopes into calderas. Mixing with rain, they gather into a 'prebiotic soup'—concentrating in small pools while avoiding the massive dilution of the early global ocean.",
      es: "Compuestos orgánicos clave sintetizados en el disco de acreción del Sistema Solar caen a la Tierra como polvo y meteoritos. En tierras volcánicas, estos compuestos ruedan por las laderas hacia las calderas. Al mezclarse con la lluvia, se reúnen en una 'sopa prebiótica', concentrándose en pequeñas charcas y evitando la dilución masiva del océano global primitivo."
    },
    color: "#fb923c",
    factorLabel: { en: "Sea Level", es: "Nivel del Mar" },
    factorMin: 0,
    factorMax: 100,
    idealFactor: 35,
    secondaryFactorLabel: { en: "Falling Rate", es: "Tasa de Caída" },
    secondaryFactorMin: 1,
    secondaryFactorMax: 100,
    secondaryIdealFactor: 15,
    tertiaryFactorLabel: { en: "Rain Intensity", es: "Intensidad de Lluvia" },
    tertiaryFactorMin: 0,
    tertiaryFactorMax: 100,
    tertiaryIdealFactor: 40
  },
  {
    id: Step.Concentration,
    title: {
      en: "Step 2: Concentration",
      es: "Paso 2: Concentración"
    },
    shortDesc: {
      en: "Heat and evaporation create a 'soup of life'.",
      es: "El calor y la evaporación crean una 'sopa de vida'."
    },
    fullDesc: {
      en: "Hydrothermal pools concentrate organics through evaporation and heat. This 'warm little pond' allows chemicals to mix and interact between interconnected pools.",
      es: "Las pozas hidrotérmicas concentran los compuestos orgánicos mediante la evaporación y el calor. Esta 'pequeña charca tibia' permite que los químicos se mezclen e interactúen entre charcas interconectadas."
    },
    color: "#facc15",
    factorLabel: { en: "Concentration (Heat)", es: "Concentración (Calor)" },
    factorMin: 1,
    factorMax: 100,
    idealFactor: 75
  },
  {
    id: Step.Cycling,
    title: {
      en: "Step 3: Cycling",
      es: "Paso 3: Ciclado"
    },
    shortDesc: {
      en: "Wet/dry cycles build complex protocells.",
      es: "Los ciclos de humedad y sequía construyen protocélulas complejas."
    },
    fullDesc: {
      en: "Geysers fill pools which then dry down. This cycle pushes systems away from equilibrium, allowing lipids and polymers to bud off into membrane-bound protocells.",
      es: "Los géiseres llenan las pozas que luego se secan. Este ciclo aleja a los sistemas del equilibrio, permitiendo que los lípidos y polímeros se separen en protocélulas rodeadas por membranas."
    },
    color: "#4ade80",
    factorLabel: { en: "Wet Duration (seconds)", es: "Duración Húmeda (segundos)" },
    factorMin: 1,
    factorMax: 20,
    idealFactor: 8,
    secondaryFactorLabel: { en: "Dry Duration (seconds)", es: "Duración Seca (segundos)" },
    secondaryFactorMin: 1,
    secondaryFactorMax: 20,
    secondaryIdealFactor: 6
  },
  {
    id: Step.Distribution,
    title: {
      en: "Step 4: Distribution & Adaptation",
      es: "Paso 4: Distribución y Adaptación"
    },
    shortDesc: {
      en: "Protocells flow through chemical niches and evolve.",
      es: "Las protocélulas fluyen a través de nichos químicos y evolucionan."
    },
    fullDesc: {
      en: "Protocells navigate a branched landscape of varying chemistry. As they move from pond to pond, environmental selection favors those whose internal chemistry matches the local niche. Those that adapt survive to reproduce, while poorly adapted systems decay—mimicking early Darwinian selection before true genetic inheritance.",
      es: "Las protocélulas navegan por un paisaje ramificado de química variable. A medida que se mueven de charca en charca, la selección ambiental favorece a aquellas cuya química interna coincide con el nicho local. Las que se adaptan sobreviven para reproducirse, mientras que los sistemas mal adaptados decaen, imitando la selección darwiniana temprana antes de la verdadera herencia genética."
    },
    color: "#2dd4bf",
    factorLabel: { en: "River Current", es: "Corriente del Río" },
    factorMin: 1,
    factorMax: 8,
    idealFactor: 3
  },
  {
    id: Step.Colonization,
    title: {
      en: "Step 5: Colonization",
      es: "Paso 5: Colonización"
    },
    shortDesc: {
      en: "Life reaches the oceans and forms stromatolites.",
      es: "La vida llega a los océanos y forma estromatolitos."
    },
    fullDesc: {
      en: "As life becomes robust through adaptation, it survives violent tides and colonizes the world's oceans. Microbial communities begin to aggregate into massive structures, leaving fossils called stromatolites and forever transforming the planet's atmosphere.",
      es: "A medida que la vida se vuelve robusta a través de la adaptación, sobrevive a mareas violentas y coloniza los océanos del mundo. Las comunidades microbianas comienzan a agregarse en estructuras masivas, dejando fósiles llamados estromatolitos y transformando para siempre la atmósfera del planeta."
    },
    color: "#a78bfa",
    factorLabel: { en: "Colony Vitality", es: "Vitalidad de la Colonia" },
    factorMin: 10,
    factorMax: 200,
    idealFactor: 150,
    secondaryFactorLabel: { en: "Growth Selectivity", es: "Selectividad de Crecimiento" },
    secondaryFactorMin: 0,
    secondaryFactorMax: 100,
    secondaryIdealFactor: 20
  }
];

export const UI_TRANSLATIONS = {
  phases: { en: "Phases of Life", es: "Fases de la Vida" },
  drivers: { en: "Environmental Drivers", es: "Controladores Ambientales" },
  reset: { en: "Reset", es: "Reiniciar" },
  ideal: { en: "Ideal", es: "Ideal" },
  interactive: { en: "Interactive Simulation", es: "Simulación Interactiva" },
  stepSelection: { en: "Step Selection", es: "Selección de Paso" },
  hideSidebar: { en: "Hide Sidebar", es: "Ocultar Barra" },
  showSidebar: { en: "Show Sidebar", es: "Mostrar Barra" },
  language: { en: "Español", es: "English" }
};
