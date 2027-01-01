import { OrganReport } from '../types/quantum';

export type ComplaintCategoryId =
  | 'peredaran_darah'
  | 'sendi_lutut'
  | 'metabolisme_pencernaan';

export interface ComplaintCategoryConfig {
  id: ComplaintCategoryId;
  title: string;
  shortDesc: string;
  organIds: string[];
  adviceSummary: string;
}

export interface ComplaintCategoryResult extends ComplaintCategoryConfig {
  totalOrgans: number;
  warningOrgans: OrganReport[];
  attentionOrgans: OrganReport[];
  warningCount: number;
  attentionCount: number;
  /** Percentage of organs in this category currently at 'peringatan' */
  warningRatioPct: number;
  /** True when this category has the highest warning count (and > 0) */
  isPrimary: boolean;
  /** Rank 1..3 ordered by warningCount desc, then attentionCount desc */
  rank: number;
}

export const COMPLAINT_CATEGORIES: ComplaintCategoryConfig[] = [
  {
    id: 'peredaran_darah',
    title: 'Peredaran Darah',
    shortDesc: 'Jantung, pembuluh darah, kolesterol, oksigenasi & mikrosirkulasi',
    organIds: [
      'kardiovaskular',
      'kolesterol_total',
      'saraf_otak',
      'paru_paru',
      'koenzim',
      'mata',
      'kualitas_fisik',
    ],
    adviceSummary:
      'Prioritaskan kardio ringan rutin, hidrasi cukup, omega-3, dan pantau tekanan darah serta profil lipid.',
  },
  {
    id: 'sendi_lutut',
    title: 'Sendi dan Lutut',
    shortDesc: 'Tulang belakang, kepadatan tulang, rematik, asam urat & mineral tulang',
    organIds: [
      'penyakit_tulang',
      'kepadatan_tulang',
      'rematik_tulang',
      'pertumbuhan_tulang',
      'asam_urat',
      'kalsium_magnesium',
    ],
    adviceSummary:
      'Jaga asupan kalsium, vitamin D3 & magnesium, kurangi makanan tinggi purin, serta lakukan peregangan low-impact.',
  },
  {
    id: 'metabolisme_pencernaan',
    title: 'Metabolisme dan Pencernaan',
    shortDesc: 'Lambung, usus, hati, empedu, pankreas, ginjal, gula darah & lemak',
    organIds: [
      'gastrointestinal',
      'usus_besar',
      'hati',
      'kantung_empedu',
      'pankreas',
      'ginjal',
      'gula_darah',
      'obesitas',
      'endokrin',
      'toksin',
      'zinc_trace',
      'vitamin',
      'asam_amino',
    ],
    adviceSummary:
      'Atur pola makan tinggi serat & rendah gula sederhana, makan teratur, cukup air putih, dan batasi lemak jenuh.',
  },
];

export function summarizeComplaintCategories(
  organs: OrganReport[]
): ComplaintCategoryResult[] {
  const raw = COMPLAINT_CATEGORIES.map((cfg) => {
    const matched = organs.filter((o) => cfg.organIds.includes(o.id));
    const warningOrgans = matched.filter((o) => o.status === 'peringatan');
    const attentionOrgans = matched.filter((o) => o.status === 'perhatian');
    const totalOrgans = matched.length;
    const warningRatioPct =
      totalOrgans > 0 ? Math.round((warningOrgans.length / totalOrgans) * 100) : 0;

    return {
      ...cfg,
      totalOrgans,
      warningOrgans,
      attentionOrgans,
      warningCount: warningOrgans.length,
      attentionCount: attentionOrgans.length,
      warningRatioPct,
      isPrimary: false,
      rank: 1,
    };
  });

  // Sort strictly by number of organs in 'peringatan' (warningCount), tie-break by attentionCount
  const sorted = [...raw].sort(
    (a, b) =>
      b.warningCount - a.warningCount ||
      b.attentionCount - a.attentionCount ||
      b.warningRatioPct - a.warningRatioPct
  );

  const maxWarning = sorted[0]?.warningCount ?? 0;

  // Map rank & primary flag back while keeping predictable 1..3 display or ranked order
  const rankMap = new Map<ComplaintCategoryId, { rank: number; isPrimary: boolean }>();
  sorted.forEach((item, idx) => {
    rankMap.set(item.id, {
      rank: idx + 1,
      isPrimary: maxWarning > 0 && item.warningCount === maxWarning,
    });
  });

  return sorted.map((item) => {
    const meta = rankMap.get(item.id)!;
    return {
      ...item,
      rank: meta.rank,
      isPrimary: meta.isPrimary,
    };
  });
}
