export type Group = "посуда" | "уборка" | "декор";

export type CatalogRow = {
  id: string;
  group: Group;
  name: string;
  tnved: string;
  okpd2: string;
  note: string;
  page: string;
  examples: string;
  review_flag: string;
  checked_at: string;
};

export const groups: Record<Group, string> = {
  посуда: "Посуда и утварь",
  уборка: "Уборка",
  декор: "Декор и интерьер",
};

const aliases: Record<string, string> = {
  "посуда-05": "кружка чашка тарелка из керамики",
  "декор-01": "чайная свеча формовая свеча",
  "декор-07": "гипсовое кашпо гипсовая подставка",
};

function words(value: string) {
  return value.toLowerCase().replaceAll("ё", "е").match(/[а-яa-z0-9]+/g) ?? [];
}

function matchesCode(row: CatalogRow, query: string) {
  const digits = query.replace(/\s/g, "");
  if (digits.includes(".")) {
    return (row.okpd2.split("(")[0].match(/\d+(?:\.\d+)+/g) ?? []).some(
      code => digits === code || digits.startsWith(code + "."),
    );
  }
  const codes = row.tnved.replace(/<\d+>/g, "").match(/\b\d{4}(?: \d{2}(?: \d{3}(?: \d)?)?)?\b/g) ?? [];
  return codes.some(value => {
    const code = value.replaceAll(" ", "");
    return digits === code || (digits.length === 10 && digits.startsWith(code));
  });
}

export function findRows(rows: CatalogRow[], query: string) {
  query = query.trim();
  if (!query) return rows;
  if (/^\d[\d.\s]*$/.test(query)) return rows.filter(row => matchesCode(row, query));
  const terms = words(query);
  if (!terms.length) return [];
  return rows.filter(row => {
    const tokens = words(`${row.name} ${row.examples} ${aliases[row.id] ?? ""}`);
    return terms.every(term => tokens.some(token => {
      if (term === token) return true;
      return term.length >= 4 && token.startsWith(term.slice(0, Math.max(4, term.length - 2)));
    }));
  });
}
