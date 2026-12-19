export type Gender = 'Laki-laki' | 'Perempuan';

export type ScanPresetProfile =
  | 'sehat'
  | 'metabolik'
  | 'mineral_tulang'
  | 'stres_kelelahan'
  | 'acak';

export type StatusLevel = 'normal' | 'perhatian' | 'peringatan';

export type OrganCategory =
  | 'Organ Vital'
  | 'Metabolisme & Darah'
  | 'Vitamin & Mineral'
  | 'Tulang & Sendi'
  | 'Sistem Lainnya';

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  complaint: string;
  preset: ScanPresetProfile;
}

export interface BiomarkerParam {
  id: string;
  name: string;
  unit: string;
  minNormal: number;
  maxNormal: number;
  measured: number;
  status: StatusLevel;
  direction: 'normal' | 'rendah' | 'tinggi';
  precision: number;
  clinicalNote: string;
}

export interface OrganReport {
  index: number; // 1 to 30
  id: string;
  name: string;
  shortName: string;
  category: OrganCategory;
  region3D: 'head' | 'chest' | 'abdomen' | 'pelvis' | 'skeleton' | 'vascular';
  anchor3D: [number, number, number];
  resonanceFreqHz: number;
  overallScore: number; // 0-100 resonance index
  status: StatusLevel;
  summary: string;
  recommendations: string[];
  nutritionTips: string[];
  parameters: BiomarkerParam[];
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  patient: PatientProfile;
  overallIndex: number;
  normalCount: number;
  attentionCount: number;
  warningCount: number;
  organs: OrganReport[];
  integratedAdvice: {
    priorityTitle: string;
    dietaryPlan: string[];
    lifestylePlan: string[];
    micronutrientFocus: string[];
    medicalFollowUp: string[];
  };
}
