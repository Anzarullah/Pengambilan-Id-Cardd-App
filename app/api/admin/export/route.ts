import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { requireAdmin } from '@/lib/auth';
import { getExportRows, fmt, type ExportRow } from '@/lib/export-data';

// Cegah formula injection di Excel (nama diawali = + - @)
const safe = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);
const STATUS = { pending: 'Belum', handed_over: 'Diserahkan', confirmed: 'Dikonfirmasi' };

const headSudah = ['No', 'Nama', 'Tempat Tugas', 'Status', 'Waktu Serah Terima', 'Petugas', 'Meja', 'Diambil Oleh'];
const headBelum = ['No', 'Nama', 'Tempat Tugas'];

const bodySudah = (rows: ExportRow[]) =>
  rows.map((r, i) => [
    i + 1, safe(r.nama), safe(r.tempatTugas), STATUS[r.status], fmt(r.handedAt),
    safe(r.petugas), safe(r.meja), safe(r.pengambil),
  ]);
const bodyBelum = (rows: ExportRow[]) =>
  rows.map((r, i) => [i + 1, safe(r.nama), safe(r.tempatTugas)]);

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sp = new URL(req.url).searchParams;
  const format = sp.get('format') === 'pdf' ? 'pdf' : 'xlsx';
  const s = sp.get('scope');
  const scope = s === 'sudah' || s === 'belum' ? s : 'semua';

  const rows = await getExportRows();
  const sudah = rows.filter((r) => r.status !== 'pending');
  const belum = rows.filter((r) => r.status === 'pending');
  const stamp = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Makassar' });
  const filename = `idcard-${scope}-${stamp}.${format}`;

  let bytes: Uint8Array;
  let contentType: string;

  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new();
    if (scope !== 'belum') {
      const ws = XLSX.utils.aoa_to_sheet([headSudah, ...bodySudah(sudah)]);
      ws['!cols'] = [{ wch: 5 }, { wch: 32 }, { wch: 30 }, { wch: 14 }, { wch: 24 }, { wch: 18 }, { wch: 12 }, { wch: 24 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Sudah Ambil');
    }
    if (scope !== 'sudah') {
      const ws = XLSX.utils.aoa_to_sheet([headBelum, ...bodyBelum(belum)]);
      ws['!cols'] = [{ wch: 5 }, { wch: 32 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Belum Ambil');
    }
    bytes = new Uint8Array(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
    contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  } else {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const generated = `Dibuat: ${fmt(new Date().toISOString())}`;
    let first = true;

    const section = (title: string, head: string[], body: (string | number)[][]) => {
      if (!first) doc.addPage();
      first = false;
      doc.setFontSize(14);
      doc.text(title, 14, 15);
      doc.setFontSize(9);
      doc.text(generated, 14, 21);
      autoTable(doc, {
        head: [head], body, startY: 25,
        styles: { fontSize: 9, cellPadding: 1.8 },
        headStyles: { fillColor: [30, 30, 30] },
      });
    };

    if (scope !== 'belum')
      section(`Sudah Mengambil ID Card (${sudah.length} dari ${rows.length})`, headSudah, bodySudah(sudah));
    if (scope !== 'sudah')
      section(`Belum Mengambil ID Card (${belum.length} dari ${rows.length})`, headBelum, bodyBelum(belum));

    bytes = new Uint8Array(doc.output('arraybuffer'));
    contentType = 'application/pdf';
  }

  return new Response(bytes as BodyInit, {
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}