import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "csv-parse/sync";
import { groups, type CatalogRow } from "./search.ts";

export function parseCatalog(content: string) {
  const rows = parse<CatalogRow>(content, { columns: true, bom: true, skip_empty_lines: true });
  if (rows.length !== 29 || new Set(rows.map(row => row.id)).size !== 29) {
    throw new Error("Ожидается 29 уникальных строк каталога");
  }
  for (const row of rows) {
    if (!Object.hasOwn(groups, row.group) || !row.id?.startsWith(row.group + "-") ||
        !row.name || !row.examples || !row.tnved || !row.okpd2 || !/^\d{4}-\d{2}-\d{2}$/.test(row.checked_at)) {
      throw new Error(`Неверные данные строки ${row.id}`);
    }
  }
  return rows;
}

export function loadCatalog() {
  return parseCatalog(readFileSync(join(process.cwd(), "data", "perechen.csv"), "utf8"));
}

export const catalogCheckedAt = "2026-11-27";
