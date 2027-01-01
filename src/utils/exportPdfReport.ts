import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { KEY_HIGHLIGHT_IDS } from '../data/quantumData';
import { ScanRecord, StatusLevel } from '../types/quantum';
import { summarizeComplaintCategories } from './complaintCategories';

type JsPdfWithAutoTable = jsPDF & {
  lastAutoTable?: { finalY: number };
};

function statusText(status: StatusLevel): string {
  if (status === 'normal') return 'Normal';
  if (status === 'perhatian') return 'Perhatian Ringan';
  return 'Peringatan';
}

function statusRgb(status: StatusLevel): [number, number, number] {
  if (status === 'normal') return [16, 185, 129];
  if (status === 'perhatian') return [217, 119, 6];
  return [225, 29, 72];
}

function sanitizeFileName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'pasien';
}

export function exportScanReportPdf(scan: ScanRecord): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  }) as JsPdfWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const bmi = scan.patient.weightKg / Math.pow(scan.patient.heightCm / 100, 2);
  const bmiLabel =
    bmi < 18.5
      ? 'Berat Kurang'
      : bmi < 25
      ? 'Berat Ideal'
      : bmi < 30
      ? 'Kelebihan Berat'
      : 'Obesitas';

  // Top Header Banner
  doc.setFillColor(7, 45, 110);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PT. VICTORIA DUTA EXPANSI', margin, 11);

  doc.setTextColor(186, 230, 253);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`NIB : 2907240077019  |  ID: ${scan.id}`, margin, 16.5);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('LAPORAN ANALISIS KUANTUM RESONANSI MAGNETIK', margin, 25);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `Tanggal Pemeriksaan: ${new Date(scan.timestamp).toLocaleString('id-ID')}`,
    margin,
    30.5
  );

  // Patient Profile Box
  let y = 40;
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('DATA PASIEN', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Nama : ${scan.patient.name}`, margin + 4, y + 12.5);
  doc.text(`Jenis Kelamin : ${scan.patient.gender}`, margin + 4, y + 18.5);

  doc.text(`Usia : ${scan.patient.age} tahun`, margin + 74, y + 12.5);
  doc.text(
    `Tinggi / Berat : ${scan.patient.heightCm} cm / ${scan.patient.weightKg} kg`,
    margin + 74,
    y + 18.5
  );

  doc.setFont('helvetica', 'bold');
  doc.text(`IMT : ${bmi.toFixed(1)} (${bmiLabel})`, margin + 136, y + 12.5);

  // 4 Executive KPI Cards
  y += 29;
  const kpiGap = 3.5;
  const kpiW = (contentWidth - kpiGap * 3) / 4;
  const kpis = [
    {
      label: 'Indeks Kesehatan Total',
      value: `${scan.overallIndex}/100`,
      color: [15, 23, 42] as [number, number, number],
    },
    {
      label: 'Organ Normal',
      value: `${scan.normalCount}/30`,
      color: [5, 150, 105] as [number, number, number],
    },
    {
      label: 'Perhatian Ringan',
      value: `${scan.attentionCount} organ`,
      color: [217, 119, 6] as [number, number, number],
    },
    {
      label: 'Status Peringatan',
      value: `${scan.warningCount} organ`,
      color: [225, 29, 72] as [number, number, number],
    },
  ];

  kpis.forEach((kpi, idx) => {
    const kx = margin + idx * (kpiW + kpiGap);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(kx, y, kpiW, 17, 1.5, 1.5, 'FD');

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(kpi.label, kx + 3, y + 5.5);

    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(kpi.value, kx + 3, y + 13);
  });

  // 3 Complaint Categories Summary Table (based on warning-status organs)
  const complaintCategories = summarizeComplaintCategories(scan.organs);
  y += 23;
  doc.setTextColor(7, 45, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('RANGKUMAN KATEGORI KELUHAN (NILAI PERINGATAN)', margin, y);

  autoTable(doc, {
    startY: y + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [185, 28, 28],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 23, 42],
      cellPadding: 2.2,
    },
    columnStyles: {
      0: { cellWidth: 16, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 46, fontStyle: 'bold' },
      2: { cellWidth: 30, halign: 'center' },
      3: { cellWidth: 'auto' },
    },
    head: [['Rank', 'Kategori Keluhan', 'Organ Peringatan', 'Daftar Organ Peringatan']],
    body: complaintCategories.map((cat) => [
      cat.isPrimary ? 'UTAMA' : `#${cat.rank}`,
      cat.title,
      `${cat.warningCount} / ${cat.totalOrgans} (${cat.warningRatioPct}%)`,
      cat.warningOrgans.length > 0
        ? cat.warningOrgans.map((o) => o.shortName).join(', ')
        : 'Tidak ada organ peringatan',
    ]),
  });

  // 7 Highlight Biomarkers Table
  y = (doc.lastAutoTable?.finalY ?? y + 35) + 7;
  doc.setTextColor(7, 45, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('SOROTAN BIOMARKER UTAMA', margin, y);

  const highlightOrgans = KEY_HIGHLIGHT_IDS.map((id) =>
    scan.organs.find((o) => o.id === id)
  ).filter((o): o is NonNullable<typeof o> => Boolean(o));

  autoTable(doc, {
    startY: y + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [7, 45, 110],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 23, 42],
      cellPadding: 2.2,
    },
    columnStyles: {
      0: { cellWidth: 34, fontStyle: 'bold' },
      1: { cellWidth: 42 },
      2: { cellWidth: 26, halign: 'right' },
      3: { cellWidth: 28, halign: 'center' },
      4: { cellWidth: 'auto' },
    },
    head: [['Panel Organ', 'Parameter Inti', 'Hasil', 'Status', 'Saran Singkat']],
    body: highlightOrgans.map((org) => {
      const p = org.parameters[0];
      const advice = org.status === 'normal' ? p.clinicalNote : org.recommendations[0];
      return [
        org.shortName,
        p.name,
        `${p.measured.toFixed(p.precision)} ${p.unit}`,
        statusText(org.status),
        advice,
      ];
    }),
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        const org = highlightOrgans[data.row.index];
        if (org) {
          const rgb = statusRgb(org.status);
          data.cell.styles.textColor = rgb;
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  // Integrated Health Advice Table
  const afterHighlightY = (doc.lastAutoTable?.finalY ?? y + 60) + 7;
  let adviceStartY = afterHighlightY;
  if (adviceStartY > pageHeight - 60) {
    doc.addPage();
    adviceStartY = 18;
  }

  doc.setTextColor(7, 45, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('RENCANA AKSI & SARAN KESEHATAN TERPADU', margin, adviceStartY);

  autoTable(doc, {
    startY: adviceStartY + 3,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [14, 87, 189],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 23, 42],
      cellPadding: 2.4,
    },
    columnStyles: {
      0: { cellWidth: 44, fontStyle: 'bold' },
      1: { cellWidth: 'auto' },
    },
    head: [['Kategori Rencana', 'Rekomendasi Personalisasi']],
    body: [
      ['Pola Makan & Gizi', scan.integratedAdvice.dietaryPlan.map((x, i) => `${i + 1}. ${x}`).join('\n')],
      ['Aktivitas & Gaya Hidup', scan.integratedAdvice.lifestylePlan.map((x, i) => `${i + 1}. ${x}`).join('\n')],
      ['Fokus Mikronutrien', scan.integratedAdvice.micronutrientFocus.map((x, i) => `${i + 1}. ${x}`).join('\n')],
      ['Evaluasi Klinis Lanjutan', scan.integratedAdvice.medicalFollowUp.map((x, i) => `${i + 1}. ${x}`).join('\n')],
    ],
  });

  // Complete 30 Organs Report Table
  const afterAdviceY = (doc.lastAutoTable?.finalY ?? adviceStartY + 55) + 7;
  let organsStartY = afterAdviceY;
  if (organsStartY > pageHeight - 50) {
    doc.addPage();
    organsStartY = 18;
  }

  doc.setTextColor(7, 45, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('RINCIAN LENGKAP PEMINDAIAN 30 ORGAN', margin, organsStartY);

  autoTable(doc, {
    startY: organsStartY + 3,
    margin: { left: margin, right: margin },
    theme: 'striped',
    headStyles: {
      fillColor: [7, 45, 110],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [15, 23, 42],
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      1: { cellWidth: 36, fontStyle: 'bold' },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 26, halign: 'center' },
      4: { cellWidth: 34 },
      5: { cellWidth: 'auto' },
    },
    head: [['No', 'Organ / Sistem', 'Skor', 'Status', 'Parameter Utama', 'Saran Kesehatan']],
    body: scan.organs.map((org) => {
      const p = org.parameters[0];
      const paramStr = p
        ? `${p.name}: ${p.measured.toFixed(p.precision)} ${p.unit}`
        : '-';
      return [
        String(org.index),
        org.name,
        `${org.overallScore}/100`,
        statusText(org.status),
        paramStr,
        org.recommendations[0] || org.summary,
      ];
    }),
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 3) {
        const org = scan.organs[data.row.index];
        if (org) {
          const rgb = statusRgb(org.status);
          data.cell.styles.textColor = rgb;
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  // Disclaimer & Footer with Page Numbers across every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'PT. VICTORIA DUTA EXPANSI (NIB: 2907240077019) — Skrining preventif, bukan pengganti diagnosis dokter.',
      margin,
      pageHeight - 8.5
    );
    doc.text(
      `Halaman ${i} / ${totalPages}`,
      pageWidth - margin,
      pageHeight - 8.5,
      { align: 'right' }
    );
  }

  const fileName = `Laporan-QRMA-${sanitizeFileName(scan.patient.name)}-${scan.id}.pdf`;

  const androidBridge =
    typeof window !== 'undefined' ? window.AndroidQrmaBridge : undefined;
  if (androidBridge?.savePdfBase64) {
    const dataUri = doc.output('datauristring');
    const base64 = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
    if (androidBridge.savePdfBase64(fileName, base64)) {
      return fileName;
    }
  }

  // Save directly via Blob anchor download so it works reliably on mobile & preview iframes
  const pdfBlob = doc.output('blob');
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);

  return fileName;
}
