const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Guard against spreadsheet formula injection (CSV/Excel/Sheets)
 * by prefixing dangerous leading characters with a single quote.
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = FORMULA_PREFIX.test(str) ? `'${str}` : str;
  const escaped = safe.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(sanitizeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(","));
  return [headerLine, ...bodyLines].join("\r\n");
}
