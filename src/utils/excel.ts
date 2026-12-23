export interface ExcelSheetSpec {
  name: string;
  rows: Record<string, string | number | boolean | null | undefined>[];
}

function sanitizeSheetName(raw: string): string {
  return raw.replace(/[\[\]\*\?\/\\:]/g, ' ').trim().slice(0, 31) || 'Sheet1';
}

/** Neutralize spreadsheet formula injection when exporting untrusted text cells. */
function safeCellValue(val: string | number | boolean | null | undefined): string | number | boolean | null {
  if (val === undefined || val === null) return '';
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  const str = String(val);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

async function buildAndDownloadXlsx(filename: string, sheets: ExcelSheetSpec[]): Promise<void> {
  const { default: ExcelJS } = await import('exceljs');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Astro Logical Solutions';
  wb.created = new Date();

  for (const sheet of sheets) {
    const safeRows = sheet.rows.length > 0 ? sheet.rows : [{ Status: 'No records' }];
    const ws = wb.addWorksheet(sanitizeSheetName(sheet.name));
    const keys = Object.keys(safeRows[0]);
    ws.columns = keys.map((key) => {
      let maxLen = key.length;
      for (const row of safeRows.slice(0, 200)) {
        const len = String(row[key] ?? '').length;
        if (len > maxLen) maxLen = len;
      }
      return { header: key, key, width: Math.min(48, Math.max(12, maxLen + 2)) };
    });
    ws.getRow(1).font = { bold: true };
    for (const row of safeRows) {
      const sanitized: Record<string, string | number | boolean | null> = {};
      for (const k of keys) {
        sanitized[k] = safeCellValue(row[k]);
      }
      ws.addRow(sanitized);
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  const safeName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportWorkbookXlsx(filename: string, sheets: ExcelSheetSpec[]): void {
  void buildAndDownloadXlsx(filename, sheets).catch((err) => {
    console.error('Excel export failed:', err instanceof Error ? err.message : err);
  });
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

const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_IMPORT_ROWS = 2000;

export async function parseProductSpreadsheet(file: File): Promise<{ rows: ImportedProductRow[]; errors: string[] }> {
  if (file.size > MAX_IMPORT_BYTES) {
    return { rows: [], errors: ['Spreadsheet exceeds the 5 MB upload limit.'] };
  }

  const rawRows: Record<string, string>[] = [];
  if (/\.csv$/i.test(file.name) || /\.txt$/i.test(file.name)) {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) {
      return { rows: [], errors: ['CSV file has no data rows.'] };
    }
    const headers = parseCsvLine(lines[0]);
    for (const line of lines.slice(1, MAX_IMPORT_ROWS + 1)) {
      const cols = parseCsvLine(line);
      const record: Record<string, string> = {};
      headers.forEach((h, i) => {
        record[h] = cols[i] ?? '';
      });
      rawRows.push(record);
    }
  } else {
    const buffer = await file.arrayBuffer();
    const { default: ExcelJS } = await import('exceljs');
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer);
    const ws = wb.worksheets[0];
    if (!ws) {
      return { rows: [], errors: ['Spreadsheet has no sheets.'] };
    }
    const headers: string[] = [];
    ws.getRow(1).eachCell({ includeEmpty: true }, (cell, colNumber) => {
      headers[colNumber] = String(cell.text ?? cell.value ?? '').trim();
    });
    const lastRow = Math.min(ws.rowCount, MAX_IMPORT_ROWS + 1);
    for (let r = 2; r <= lastRow; r++) {
      const row = ws.getRow(r);
      const record: Record<string, string> = {};
      let hasValue = false;
      headers.forEach((h, colIdx) => {
        if (!h) return;
        const val = String(row.getCell(colIdx).text ?? row.getCell(colIdx).value ?? '').trim();
        if (val) hasValue = true;
        record[h] = val;
      });
      if (hasValue) rawRows.push(record);
    }
  }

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
    const mrp = mrpRaw >= price ? Math.round(mrpRaw) : price;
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
