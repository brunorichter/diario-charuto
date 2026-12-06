export interface CriterionScore {
  score: number;
  notes: string;
}

export type TastingStage = 'initial' | 'firstThird' | 'secondThird' | 'lastThird';

export type StageFlavors = Record<TastingStage, string[]>;

export const TASTING_STAGES: { key: TastingStage; label: string; shortLabel: string }[] = [
  { key: 'initial', label: 'Parte inicial', shortLabel: 'Inicial' },
  { key: 'firstThird', label: 'Primeiro terço', shortLabel: '1º Terço' },
  { key: 'secondThird', label: 'Segundo terço', shortLabel: '2º Terço' },
  { key: 'lastThird', label: 'Terceiro terço', shortLabel: '3º Terço' },
];

export function createEmptyStageFlavors(): StageFlavors {
  return {
    initial: [],
    firstThird: [],
    secondThird: [],
    lastThird: [],
  };
}

export interface CigarReview {
  id: string;
  createdAt: string;
  updatedAt: string;
  reviewer?: string;
  
  // Identificação
  name: string;
  origin: string;
  vitola: string;
  date: string;
  price: string;

  // Critérios (Total = 100 pontos)
  construction: CriterionScore;   // 0-10
  coldDraw: CriterionScore;       // 0-10
  firstThird: CriterionScore;     // 0-15
  secondThird: CriterionScore;    // 0-15
  lastThird: CriterionScore;      // 0-15
  smoke: CriterionScore;          // 0-10
  drawAndBurn: CriterionScore;    // 0-10
  complexity: CriterionScore;     // 0-10
  overall: CriterionScore;        // 0-5

  // Condições da degustação
  environment: string;
  drinkPairing: string;
  storage: string;
  duration: string;
  perceivedStrength: 'Suave' | 'Suave a Médio' | 'Médio' | 'Médio a Forte' | 'Forte' | '';

  // Notas da Roda de Sabores (unificado e por etapa)
  selectedFlavors: string[];
  flavorsByStage?: StageFlavors;
}

export const FLAVOR_WHEEL_DATA = [
  {
    category: 'Amadeirado',
    color: '#8D5B3C',
    notes: ['Cedro', 'Carvalho', 'Madeira'],
  },
  {
    category: 'Terroso',
    color: '#6E5D4F',
    notes: ['Terra', 'Couro', 'Mineral'],
  },
  {
    category: 'Especiarias',
    color: '#A65638',
    notes: ['Pimenta', 'Canela', 'Cravo'],
  },
  {
    category: 'Adocicado',
    color: '#B88940',
    notes: ['Mel', 'Caramelo', 'Baunilha'],
  },
  {
    category: 'Tostado',
    color: '#6B4433',
    notes: ['Café', 'Cacau', 'Castanhas'],
  },
  {
    category: 'Vegetal',
    color: '#5B6E47',
    notes: ['Ervas', 'Feno', 'Grama'],
  },
  {
    category: 'Frutado',
    color: '#8F4E56',
    notes: ['Frutas secas', 'Cítrico', 'Frutas'],
  },
  {
    category: 'Cremoso',
    color: '#9C8A6B',
    notes: ['Creme', 'Manteiga', 'Nozes'],
  },
];

export function calculateTotalScore(review: Partial<CigarReview>): number {
  return (
    (review.construction?.score || 0) +
    (review.coldDraw?.score || 0) +
    (review.firstThird?.score || 0) +
    (review.secondThird?.score || 0) +
    (review.lastThird?.score || 0) +
    (review.smoke?.score || 0) +
    (review.drawAndBurn?.score || 0) +
    (review.complexity?.score || 0) +
    (review.overall?.score || 0)
  );
}

export function getScoreClassification(score: number): { label: string; color: string } {
  if (score === 0) return { label: 'Em avaliação', color: 'text-stone-400' };
  if (score < 60) return { label: 'Abaixo da média', color: 'text-red-400' };
  if (score < 75) return { label: 'Regular', color: 'text-amber-400' };
  if (score < 85) return { label: 'Bom', color: 'text-emerald-400' };
  if (score < 92) return { label: 'Excelente', color: 'text-amber-300' };
  return { label: 'Excepcional / Obra-prima', color: 'text-yellow-300' };
}
