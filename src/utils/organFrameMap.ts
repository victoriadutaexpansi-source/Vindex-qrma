
export type AnatomicalShotKey =
  | 'cranial'
  | 'heart'
  | 'lungs'
  | 'stomach'
  | 'intestines'
  | 'liver'
  | 'gallbladder'
  | 'pancreas'
  | 'kidneys'
  | 'pelvis'
  | 'knee';

export const ORGAN_SCAN_IMAGES: Record<AnatomicalShotKey, string> = {
  cranial: './assets/aistudio/1798783048043_a414ad5d.jpg',
  heart: './assets/aistudio/1798782670953_3ba662ea.jpg',
  lungs: './assets/aistudio/1798782698720_4833b6aa.jpg',
  stomach: './assets/aistudio/1798782865848_26cd25f1.jpg',
  intestines: './assets/aistudio/1798782827687_d1888d40.jpg',
  liver: './assets/aistudio/1798782896282_dd616689.jpg',
  gallbladder: './assets/aistudio/1798782956818_6d2b6c66.jpg',
  pancreas: './assets/aistudio/1798782986922_17b92196.jpg',
  kidneys: './assets/aistudio/1798782930198_9820cc12.jpg',
  pelvis: './assets/aistudio/1798783019155_eae36259.jpg',
  knee: './assets/aistudio/1798783076098_8d48af88.jpg',
};


export interface OrganVisualMapping {
  shot: AnatomicalShotKey;
  regionLabel: string;
  /** Full-body percentage coordinates [x%, y%, w%, h%] on the trimmed 362x1031 full-body image */
  bodyRect: { x: number; y: number; w: number; h: number };
  /** Pulse behavior kind rendered over the 16:9 HD coronal scan image */
  shapeKind:
    | 'heart'
    | 'lungs'
    | 'stomach'
    | 'intestines'
    | 'liver'
    | 'gallbladder'
    | 'pancreas'
    | 'kidneys'
    | 'brain'
    | 'eyes'
    | 'thyroid'
    | 'sinus'
    | 'spine'
    | 'skeleton'
    | 'joints'
    | 'pelvis'
    | 'vascular';
}

export interface OrganPulseTarget {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface OrganPulseMask extends OrganPulseTarget {
  targets?: OrganPulseTarget[];
}

export function getZoomedOrganMask(shapeKind: OrganVisualMapping['shapeKind']): OrganPulseMask {
  switch (shapeKind) {
    case 'brain':
      return { cx: 50, cy: 29, rx: 14, ry: 17 };
    case 'eyes':
      return {
        cx: 50,
        cy: 48,
        rx: 12,
        ry: 7,
        targets: [
          { cx: 43.5, cy: 48, rx: 5.5, ry: 6.5 },
          { cx: 56.5, cy: 48, rx: 5.5, ry: 6.5 },
        ],
      };
    case 'sinus':
      return { cx: 50, cy: 55, rx: 6, ry: 9 };
    case 'thyroid':
      return { cx: 50, cy: 90, rx: 10, ry: 10 };
    case 'heart':
      return { cx: 52, cy: 55, rx: 13, ry: 24 };
    case 'vascular':
      return { cx: 52, cy: 52, rx: 15, ry: 26 };
    case 'lungs':
      return {
        cx: 50,
        cy: 51,
        rx: 23,
        ry: 30,
        targets: [
          { cx: 38, cy: 51, rx: 11, ry: 30 },
          { cx: 62, cy: 51, rx: 11, ry: 30 },
        ],
      };
    case 'stomach':
      return { cx: 56, cy: 51, rx: 14, ry: 21 };
    case 'intestines':
      return { cx: 50, cy: 56, rx: 17, ry: 27 };
    case 'liver':
      return { cx: 46, cy: 45, rx: 16, ry: 17 };
    case 'gallbladder':
      return { cx: 40, cy: 55, rx: 6.5, ry: 9 };
    case 'pancreas':
      return { cx: 52, cy: 54, rx: 16, ry: 16 };
    case 'kidneys':
      return {
        cx: 50,
        cy: 50,
        rx: 18,
        ry: 15,
        targets: [
          { cx: 39, cy: 50, rx: 7.5, ry: 14 },
          { cx: 61, cy: 49, rx: 7.5, ry: 14 },
        ],
      };
    case 'pelvis':
      return { cx: 50, cy: 67, rx: 9.5, ry: 11.5 };
    case 'joints':
    case 'skeleton':
      return { cx: 50, cy: 48, rx: 13.5, ry: 19 };
    case 'spine':
      return { cx: 50, cy: 46, rx: 9, ry: 32 };
    default:
      return { cx: 50, cy: 52, rx: 15, ry: 22 };
  }
}

export function getOrganVisualMapping(organId: string): OrganVisualMapping {
  switch (organId) {
    case 'kardiovaskular':
    case 'koenzim':
      return {
        shot: 'heart',
        regionLabel: 'Jantung & Arteri Koroner',
        bodyRect: { x: 54.8, y: 25.6, w: 22.7, h: 9.5 },
        shapeKind: 'heart',
      };
    case 'kolesterol_total':
    case 'zinc_trace':
      return {
        shot: 'heart',
        regionLabel: 'Pembuluh Darah & Jantung',
        bodyRect: { x: 52.4, y: 25.6, w: 28.6, h: 11.2 },
        shapeKind: 'vascular',
      };
    case 'paru_paru':
    case 'imunitas':
      return {
        shot: 'lungs',
        regionLabel: 'Paru-Paru Kiri & Kanan',
        bodyRect: { x: 50.0, y: 25.6, w: 52.5, h: 13.4 },
        shapeKind: 'lungs',
      };
    case 'gastrointestinal':
      return {
        shot: 'stomach',
        regionLabel: 'Lambung (Gastrointestinal)',
        bodyRect: { x: 57.2, y: 34.0, w: 26.3, h: 8.4 },
        shapeKind: 'stomach',
      };
    case 'usus_besar':
    case 'obesitas':
      return {
        shot: 'intestines',
        regionLabel: 'Usus Besar & Usus Halus',
        bodyRect: { x: 50.0, y: 42.4, w: 40.6, h: 13.4 },
        shapeKind: 'intestines',
      };
    case 'hati':
    case 'toksin':
      return {
        shot: 'liver',
        regionLabel: 'Hati (Liver)',
        bodyRect: { x: 40.5, y: 32.9, w: 31.0, h: 8.4 },
        shapeKind: 'liver',
      };
    case 'kantung_empedu':
      return {
        shot: 'gallbladder',
        regionLabel: 'Kantung Empedu',
        bodyRect: { x: 38.1, y: 34.6, w: 15.5, h: 5.6 },
        shapeKind: 'gallbladder',
      };
    case 'pankreas':
    case 'gula_darah':
      return {
        shot: 'pancreas',
        regionLabel: 'Pankreas & Regulasi Glukosa',
        bodyRect: { x: 51.2, y: 35.7, w: 26.3, h: 6.1 },
        shapeKind: 'pancreas',
      };
    case 'ginjal':
    case 'asam_urat':
      return {
        shot: 'kidneys',
        regionLabel: 'Ginjal Kiri & Kanan',
        bodyRect: { x: 50.0, y: 35.7, w: 38.2, h: 7.8 },
        shapeKind: 'kidneys',
      };
    case 'saraf_otak':
      return {
        shot: 'cranial',
        regionLabel: 'Otak & Saraf Pusat',
        bodyRect: { x: 50.0, y: 5.5, w: 26.3, h: 8.9 },
        shapeKind: 'brain',
      };
    case 'mata':
      return {
        shot: 'cranial',
        regionLabel: 'Mata & Retina',
        bodyRect: { x: 50.0, y: 7.2, w: 20.3, h: 3.9 },
        shapeKind: 'eyes',
      };
    case 'endokrin':
      return {
        shot: 'cranial',
        regionLabel: 'Kelenjar Tiroid & Endokrin',
        bodyRect: { x: 50.0, y: 15.6, w: 16.7, h: 5.6 },
        shapeKind: 'thyroid',
      };
    case 'alergi':
      return {
        shot: 'cranial',
        regionLabel: 'Saluran Sinus & Imun',
        bodyRect: { x: 50.0, y: 8.9, w: 19.1, h: 5.6 },
        shapeKind: 'sinus',
      };
    case 'penyakit_tulang':
    case 'kepadatan_tulang':
    case 'kalsium_magnesium':
      return {
        shot: 'pelvis',
        regionLabel: 'Rangka & Matriks Tulang',
        bodyRect: { x: 50.0, y: 36.8, w: 35.8, h: 30.2 },
        shapeKind: 'spine',
      };
    case 'rematik_tulang':
    case 'pertumbuhan_tulang':
      return {
        shot: 'knee',
        regionLabel: 'Sendi Lutut & Tulang Panjang',
        bodyRect: { x: 50.0, y: 72.5, w: 47.7, h: 10.6 },
        shapeKind: 'joints',
      };
    case 'reproduksi':
      return {
        shot: 'pelvis',
        regionLabel: 'Area Panggul & Reproduksi',
        bodyRect: { x: 50.0, y: 50.2, w: 32.2, h: 9.5 },
        shapeKind: 'pelvis',
      };
    case 'vitamin':
    case 'asam_amino':
    case 'kualitas_fisik':
    case 'kulit_kolagen':
    default:
      return {
        shot: 'heart',
        regionLabel: 'Sistem Tubuh & Mikrosirkulasi',
        bodyRect: { x: 50.0, y: 32.3, w: 40.6, h: 25.7 },
        shapeKind: 'vascular',
      };
  }
}
