// lib/excel-import.ts
import * as XLSX from 'xlsx';

export type ParsedRow = {
  nama: string; telepon: string | null; email: string; tempat_tugas: string;
};
export type ImportResult = {
  valid: ParsedRow[];
  errors: { row: number; reason: string }[];
  duplicates: { row: number; email: string }[];
};

const HEADER_ALIASES: Record<string, keyof ParsedRow> = {
  'nama': 'nama', 'nama lengkap': 'nama',
  'nomor telepon': 'telepon', 'no telepon': 'telepon', 'telepon': 'telepon',
  'no hp': 'telepon', 'nomor hp': 'telepon',
  'email': 'email', 'e-mail': 'email',
  'tempat tugas': 'tempat_tugas', 'tempat_tugas': 'tempat_tugas',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Excel sering membuang angka 0 di depan nomor telepon
function normalizePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, '');
  if (!d) return null;
  if (d.startsWith('62')) return '0' + d.slice(2);
  if (d.startsWith('8')) return '0' + d;
  return d;
}

export function parseParticipantsExcel(buffer: ArrayBuffer): ImportResult {
  const wb = XLSX.read(buffer, { type: 'array' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '', raw: false });

  const result: ImportResult = { valid: [], errors: [], duplicates: [] };
  const seen = new Set<string>();

  rows.forEach((r, i) => {
    const rowNum = i + 2; // baris 1 = header
    const mapped: Partial<Record<keyof ParsedRow, string>> = {};
    for (const [k, v] of Object.entries(r)) {
      const key = HEADER_ALIASES[k.trim().toLowerCase()];
      if (key) mapped[key] = String(v).trim();
    }

    const nama = mapped.nama ?? '';
    const email = (mapped.email ?? '').toLowerCase();
    const tempat = mapped.tempat_tugas ?? '';

    if (!nama)  return result.errors.push({ row: rowNum, reason: 'Nama kosong' });
    if (!tempat) return result.errors.push({ row: rowNum, reason: 'Tempat tugas kosong' });
    if (!EMAIL_RE.test(email)) return result.errors.push({ row: rowNum, reason: `Email tidak valid: "${email}"` });
    if (seen.has(email)) return result.duplicates.push({ row: rowNum, email });

    seen.add(email);
    result.valid.push({
      nama, email, tempat_tugas: tempat,
      telepon: normalizePhone(mapped.telepon ?? ''),
    });
  });

  return result;
}