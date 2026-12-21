import * as XLSX from 'xlsx';

export interface ExcelSheetSpec {
  name: string;
  rows: Record<string, string | number | boolean | null | undefined>[];
}

function sanitizeSheetName(raw: string): string {
  return raw.replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 31) || 'Sheet1';
}

function computeColWidths(rows: Record<string, unknown>[]): XLSX.ColInfo[] {
  if (rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    let maxLen = key.length;
    for (const row of rows.slice(0, 200)) {
      const val = String(row[key] ?? '');
      if (val.length > maxLen) maxLen = val.length;
    }
    return { wch: Math.min(48, Math.max(12, maxLen + 2)) };
  });
}

export function exportWorkbookXlsx(filename: string, sheets: ExcelSheetSpec[]): void {
  const wb = XLSX.utils.book_new();
  for (const sheet of sheets) {
    const safeRows = sheet.rows.length > 0 ? sheet.rows : [{ Status: 'No records' }];
    const ws = XLSX.utils.json_to_sheet(safeRows);
    ws['!cols'] = computeColWidths(safeRows);
    XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(sheet.name));
  }
  const safeName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  XLSX.writeFile(wb, safeName);
}

export interface ImportedProductRow {
  sku: string;
  name: string;
  category: string;
  price: number;
  mrp: number;
  stock: number;
  description?: string;
  origin?: string;
}

export async function parseProductSpreadsheet(file: File): Promise<{ rows: ImportedProductRow[]; errors: string[] }> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) {
    return { rows: [], errors: ['Spreadsheet has no sheets.'] };
  }
  const ws = wb.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  const rows: ImportedProductRow[] = [];
  const errors: string[] = [];

  rawRows.forEach((raw, idx) => {
    const get = (candidates: string[]): string => {
      for (const k of Object.keys(raw)) {
        if (candidates.includes(k.trim().toLowerCase())) {
          return String(raw[k] ?? '').trim();
        }
      }
      return '';
    };
    const sku = get(['sku', 'code', 'product sku']);
    const name = get(['name', 'title', 'product name', 'product']);
    const category = get(['category', 'cat', 'collection']) || 'Pooja Essentials';
    const priceRaw = Number(get(['price', 'sale price', 'selling price', 'inr']) || 0);
    const mrpRaw = Number(get(['mrp', 'compare price', 'list price']) || 0);
    const stockRaw = Number(get(['stock', 'qty', 'quantity', 'inventory']) || 0);
    const description = get(['description', 'desc', 'details']);
    const origin = get(['origin', 'source']);

    if (!name) {
      errors.push(`Row ${idx + 2}: skipped because product name is missing.`);
      return;
    }
    if (!Number.isFinite(priceRaw) || priceRaw <= 0) {
      errors.push(`Row ${idx + 2} (${name}): invalid price.`);
      return;
    }
    const price = Math.round(priceRaw);
    const mrp = mrpRaw >= price ? Math.round(mrpRaw) : Math.round(price * 1.2);
    const stock = Math.max(0, Math.round(Number.isFinite(stockRaw) ? stockRaw : 0));

    rows.push({
      sku,
      name,
      category,
      price,
      mrp,
      stock,
      description: description || undefined,
      origin: origin || undefined,
    });
  });

  return { rows, errors };
}
