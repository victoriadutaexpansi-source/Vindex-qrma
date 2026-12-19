import { useEffect, useState } from 'react';

export const ORGAN_VIDEO_SRC =
  '/assets/aistudio/gemini_generated_video_7320651c_6c1d4dff_6c1d4dff.mp4';

export type AnatomicalShotKey =
  | 'fullbody'
  | 'chest'
  | 'upper_abdomen'
  | 'intestines'
  | 'head'
  | 'spine';

export interface OrganVisualMapping {
  shot: AnatomicalShotKey;
  regionLabel: string;
  /** Full-body percentage coordinates [x%, y%, w%, h%] on the square-cropped fullbody frame */
  bodyRect: { x: number; y: number; w: number; h: number };
  /** SVG shape kind rendered in 0..200 viewBox over the zoomed shot */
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

const SHOT_TIMESTAMPS: Record<AnatomicalShotKey, number> = {
  fullbody: 0.15,
  chest: 1.95,
  upper_abdomen: 3.05,
  intestines: 4.05,
  head: 5.45,
  spine: 6.75,
};

let cachedFrames: Partial<Record<AnatomicalShotKey, string>> = {};
let capturePromise: Promise<Partial<Record<AnatomicalShotKey, string>>> | null = null;

function captureVideoShots(): Promise<Partial<Record<AnatomicalShotKey, string>>> {
  if (Object.keys(cachedFrames).length === Object.keys(SHOT_TIMESTAMPS).length) {
    return Promise.resolve(cachedFrames);
  }
  if (capturePromise) return capturePromise;

  capturePromise = new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve({});
      return;
    }

    const video = document.createElement('video');
    video.src = ORGAN_VIDEO_SRC;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';

    const canvas = document.createElement('canvas');
    const targetSize = 512;
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');

    const keys = Object.keys(SHOT_TIMESTAMPS) as AnatomicalShotKey[];
    let idx = 0;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      video.removeAttribute('src');
      video.load();
      resolve({ ...cachedFrames });
    };

    const timeoutId = window.setTimeout(finish, 6000);

    const seekNext = () => {
      if (idx >= keys.length) {
        window.clearTimeout(timeoutId);
        finish();
        return;
      }
      const key = keys[idx];
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 9;
      const targetTime = Math.min(dur - 0.1, SHOT_TIMESTAMPS[key]);
      video.currentTime = Math.max(0, targetTime);
    };

    video.addEventListener('seeked', () => {
      if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        // Center square crop so 16:9 widescreen frames the body & organs cleanly
        const cropSize = Math.min(vw, vh);
        const sx = (vw - cropSize) / 2;
        const sy = (vh - cropSize) / 2;
        ctx.clearRect(0, 0, targetSize, targetSize);
        ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, targetSize, targetSize);
        try {
          cachedFrames[keys[idx]] = canvas.toDataURL('image/jpeg', 0.88);
        } catch {
          // Ignore canvas export error if any
        }
      }
      idx += 1;
      seekNext();
    });

    video.addEventListener('loadeddata', () => {
      seekNext();
    });

    video.addEventListener('error', () => {
      window.clearTimeout(timeoutId);
      finish();
    });
  });

  return capturePromise;
}

export function useOrganVideoFrames(): Partial<Record<AnatomicalShotKey, string>> {
  const [frames, setFrames] = useState<Partial<Record<AnatomicalShotKey, string>>>(() => ({
    ...cachedFrames,
  }));

  useEffect(() => {
    let active = true;
    captureVideoShots().then((res) => {
      if (active) setFrames(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return frames;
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
    case 'intestines':
      return { cx: 50, cy: 71, rx: 32, ry: 25 };
    case 'stomach':
      return { cx: 61, cy: 43, rx: 20, ry: 21 };
    case 'liver':
      return { cx: 29, cy: 31, rx: 25, ry: 22 };
    case 'gallbladder':
      return { cx: 32, cy: 52, rx: 12, ry: 13 };
    case 'pancreas':
      return { cx: 56, cy: 59, rx: 22, ry: 13 };
    case 'kidneys':
      return { cx: 50, cy: 67, rx: 34, ry: 15 };
    case 'heart':
      return { cx: 53, cy: 49, rx: 18, ry: 19 };
    case 'lungs':
      return { cx: 50, cy: 43, rx: 38, ry: 28 };
    case 'brain':
      return { cx: 50, cy: 23, rx: 25, ry: 20 };
    case 'eyes':
      return {
        cx: 50,
        cy: 37.5,
        rx: 22,
        ry: 9,
        targets: [
          { cx: 38.5, cy: 37.5, rx: 9.5, ry: 7.5 },
          { cx: 61.5, cy: 37.5, rx: 9.5, ry: 7.5 },
        ],
      };
    case 'thyroid':
      return { cx: 50, cy: 86, rx: 18, ry: 13 };
    case 'sinus':
      return { cx: 50, cy: 54, rx: 15, ry: 13 };
    case 'spine':
      return { cx: 57, cy: 66, rx: 14, ry: 30 };
    case 'skeleton':
      return { cx: 50, cy: 38, rx: 16, ry: 26 };
    case 'joints':
      return { cx: 50, cy: 67, rx: 18, ry: 14 };
    case 'pelvis':
      return { cx: 50, cy: 49, rx: 16, ry: 11 };
    case 'vascular':
    default:
      return { cx: 50, cy: 38, rx: 22, ry: 24 };
  }
}

export function getOrganVisualMapping(organId: string): OrganVisualMapping {
  switch (organId) {
    case 'kardiovaskular':
    case 'koenzim':
      return {
        shot: 'chest',
        regionLabel: 'Jantung & Arteri Koroner',
        bodyRect: { x: 51, y: 27, w: 9, h: 9 },
        shapeKind: 'heart',
      };
    case 'kolesterol_total':
    case 'zinc_trace':
      return {
        shot: 'chest',
        regionLabel: 'Pembuluh Darah & Jantung',
        bodyRect: { x: 50, y: 26, w: 12, h: 11 },
        shapeKind: 'vascular',
      };
    case 'paru_paru':
    case 'imunitas':
      return {
        shot: 'chest',
        regionLabel: 'Paru-Paru Kiri & Kanan',
        bodyRect: { x: 50, y: 25, w: 16, h: 12 },
        shapeKind: 'lungs',
      };
    case 'gastrointestinal':
      return {
        shot: 'upper_abdomen',
        regionLabel: 'Lambung (Gastrointestinal)',
        bodyRect: { x: 52, y: 34, w: 10, h: 9 },
        shapeKind: 'stomach',
      };
    case 'usus_besar':
    case 'obesitas':
      return {
        shot: 'intestines',
        regionLabel: 'Usus Besar & Usus Halus',
        bodyRect: { x: 50, y: 42, w: 14, h: 12 },
        shapeKind: 'intestines',
      };
    case 'hati':
    case 'toksin':
      return {
        shot: 'upper_abdomen',
        regionLabel: 'Hati (Liver)',
        bodyRect: { x: 47, y: 32, w: 10, h: 8 },
        shapeKind: 'liver',
      };
    case 'kantung_empedu':
      return {
        shot: 'upper_abdomen',
        regionLabel: 'Kantung Empedu',
        bodyRect: { x: 47, y: 35, w: 6, h: 6 },
        shapeKind: 'gallbladder',
      };
    case 'pankreas':
    case 'gula_darah':
      return {
        shot: 'upper_abdomen',
        regionLabel: 'Pankreas & Regulasi Glukosa',
        bodyRect: { x: 51, y: 36, w: 10, h: 7 },
        shapeKind: 'pancreas',
      };
    case 'ginjal':
    case 'asam_urat':
      return {
        shot: 'upper_abdomen',
        regionLabel: 'Ginjal Kiri & Kanan',
        bodyRect: { x: 50, y: 36, w: 14, h: 8 },
        shapeKind: 'kidneys',
      };
    case 'saraf_otak':
      return {
        shot: 'head',
        regionLabel: 'Otak & Saraf Pusat',
        bodyRect: { x: 50, y: 9, w: 10, h: 8 },
        shapeKind: 'brain',
      };
    case 'mata':
      return {
        shot: 'head',
        regionLabel: 'Mata & Retina',
        bodyRect: { x: 50, y: 11, w: 9, h: 5 },
        shapeKind: 'eyes',
      };
    case 'endokrin':
      return {
        shot: 'head',
        regionLabel: 'Kelenjar Tiroid & Endokrin',
        bodyRect: { x: 50, y: 18, w: 8, h: 6 },
        shapeKind: 'thyroid',
      };
    case 'alergi':
      return {
        shot: 'head',
        regionLabel: 'Saluran Sinus & Imun',
        bodyRect: { x: 50, y: 13, w: 8, h: 6 },
        shapeKind: 'sinus',
      };
    case 'penyakit_tulang':
      return {
        shot: 'spine',
        regionLabel: 'Tulang Belakang (Vertebra)',
        bodyRect: { x: 50, y: 31, w: 6, h: 20 },
        shapeKind: 'spine',
      };
    case 'kepadatan_tulang':
    case 'kalsium_magnesium':
      return {
        shot: 'fullbody',
        regionLabel: 'Rangka & Matriks Tulang',
        bodyRect: { x: 50, y: 35, w: 14, h: 28 },
        shapeKind: 'skeleton',
      };
    case 'rematik_tulang':
    case 'pertumbuhan_tulang':
      return {
        shot: 'fullbody',
        regionLabel: 'Sendi Lutut & Tulang Panjang',
        bodyRect: { x: 50, y: 66, w: 14, h: 14 },
        shapeKind: 'joints',
      };
    case 'reproduksi':
      return {
        shot: 'fullbody',
        regionLabel: 'Area Panggul & Reproduksi',
        bodyRect: { x: 50, y: 49, w: 12, h: 9 },
        shapeKind: 'pelvis',
      };
    case 'vitamin':
    case 'asam_amino':
    case 'kualitas_fisik':
    case 'kulit_kolagen':
    default:
      return {
        shot: 'fullbody',
        regionLabel: 'Sistem Tubuh & Mikrosirkulasi',
        bodyRect: { x: 50, y: 34, w: 16, h: 26 },
        shapeKind: 'vascular',
      };
  }
}
