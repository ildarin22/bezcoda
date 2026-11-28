import type { CatalogRow } from "./catalog/search.ts";

type DemoId = "tea" | "mug" | "planter";
export type Answer = "yes" | "no" | "unknown";

export const demos = [
  { id: "tea", title: "Чайная свеча", rowId: "декор-01" },
  { id: "mug", title: "Керамическая кружка", rowId: "посуда-05" },
  { id: "planter", title: "Гипсовое кашпо", rowId: "декор-07" },
] as const;

type Question = { kind: "question"; text: string; status?: never };
export type Result = {
  kind: "result";
  status: "required" | "exempt" | "manual";
  explanation: string;
  basis: string;
  stage?: string;
};

export const statuses = {
  required: "Подлежит",
  exempt: "Не подлежит по ПП № 1374",
  manual: "Нужна проверка",
} satisfies Record<Result["status"], string>;

export const sourceUrl = "https://publication.pravo.gov.ru/document/0001202610230044";

export function demoFor(query: string) {
  const text = query.toLowerCase().replaceAll("ё", "е").replace(/[^а-я0-9 ]/g, " ");
  if (/чайны?е?|чайная|чайную|чайной/.test(text) && /свеч/.test(text)) return demos[0];
  if (/керамич/.test(text) && /кружк/.test(text)) return demos[1];
  if (/гипс/.test(text) && /кашпо/.test(text)) return demos[2];
}

export function manualResult(row?: CatalogRow, explanation?: string): Result {
  return {
    kind: "result",
    status: "manual",
    explanation: explanation ?? (row
      ? row.review_flag || "Подтвердите назначение изделия и оба кода по документам. Затем нужно проверить применимые исключения."
      : "Не удалось подобрать строку перечня. Для сверки нужны назначение, материал и коды из документов."),
    basis: row ? `Приложение к Правилам, строка «${row.examples}»` : "Приложение к Правилам и примечание 1",
  };
}

export function demoStep(id: DemoId, answers: Answer[]): Question | Result {
  const [first, second] = answers;
  if (id === "tea") {
    const basis = "П. 3, подп. «д» Правил и примечание 10 приложения";
    if (!first) return { kind: "question", text: "Чаша круглая, из алюминия или пластика, диаметром до 38 мм и высотой до 16 мм?" };
    if (first !== "yes") {
      return { ...manualResult(undefined, "Нужно подтвердить параметры чаши или проверить другие основания для исключения."), basis };
    }
    if (!second) return { kind: "question", text: "Воск может полностью раствориться при горении?" };
    return second === "yes"
      ? { kind: "result", status: "exempt", basis, explanation: "В учебном примере чаша и воск соответствуют условиям исключения для чайной свечи." }
      : { ...manualResult(undefined, "Условие о воске для исключения не подтверждено. Для итоговой оценки нужно сверить остальные условия."), basis };
  }
  if (id === "mug") {
    const basis = "Приложение к Правилам, строка о керамической посуде";
    if (!first) return { kind: "question", text: "Это керамическая кружка для питья, а коды в документах совпадают со строкой перечня?" };
    return first === "yes"
      ? {
        kind: "result", status: "required", basis,
        explanation: "В учебном примере назначение и коды совпадают со строкой о керамической посуде. Для примера принято, что исключения не применяются.",
        stage: "Ввод новых товаров в оборот с 1 апреля 2027 г. Условия для партии проверяются отдельно.",
      }
      : { ...manualResult(undefined, "Уточните назначение кружки и сверьте оба кода по документам на изделие."), basis };
  }
  if (!first) return { kind: "question", text: "Можете подтвердить по документам, что изделие сделано из гипса без цемента или компонентов искусственного камня?" };
  const explanation = first === "yes"
    ? "Даже при известном составе проверьте назначение кашпо и оба кода по документам."
    : "Уточните точный состав смеси, назначение кашпо и оба кода по документам.";
  return {
    ...manualResult(undefined, explanation),
    basis: "Приложение к Правилам, возможное совпадение со строкой 6810 99 000 0",
  };
}
