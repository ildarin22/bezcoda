"use client";

import {
  BookOpen, Camera, CheckCircle2, ClipboardCheck, Coffee, Flame, Flower2,
  HelpCircle, PackageCheck, Search, ShieldCheck, X,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { findRows, groups, type CatalogRow, type Group } from "@/src/catalog/search";
import { demoFor, demos, demoStep, manualResult, sourceUrl, statuses, type Answer } from "../../src/demo";

const demoIcons = [Flame, Coffee, Flower2];
const choices = [
  { value: "yes", label: "Да" },
  { value: "no", label: "Нет" },
  { value: "unknown", label: "Не знаю" },
] as const;

type Session = { title: string; row?: CatalogRow; demo?: typeof demos[number]["id"] };

export function Check({ rows, checkedAt }: { rows: CatalogRow[]; checkedAt: string }) {
  const [mode, setMode] = useState<"check" | "catalog">("check");
  const [query, setQuery] = useState("");
  const [catalogQuery, setCatalogQuery] = useState("");
  const [group, setGroup] = useState<Group | "all">("all");
  const [session, setSession] = useState<Session>();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [photoFallback, setPhotoFallback] = useState(false);
  const [offer, setOffer] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);

  const result = session
    ? session.demo ? demoStep(session.demo, answers) : manualResult(session.row)
    : undefined;
  const matches = findRows(rows, catalogQuery).filter(row => group === "all" || row.group === group);

  function start(next: Session) {
    setSession(next);
    setAnswers([]);
    setOffer(false);
    setPhotoFallback(false);
    setMode("check");
    panel.current?.focus();
  }

  function startDemo(demo: typeof demos[number]) {
    start({ title: demo.title, row: rows.find(row => row.id === demo.rowId), demo: demo.id });
  }

  function reset() {
    setQuery("");
    setSession(undefined);
    setAnswers([]);
    setOffer(false);
    setPhotoFallback(false);
    setMode("check");
    panel.current?.focus();
  }

  function openCatalog(search = "") {
    setCatalogQuery(search);
    setGroup("all");
    setMode("catalog");
    panel.current?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = query.trim();
    if (!name) return;
    const demo = demoFor(name);
    if (demo) {
      startDemo(demo);
      return;
    }
    const found = findRows(rows, name);
    if (found.length > 1) {
      openCatalog(name);
      return;
    }
    start({ title: name, row: found[0] });
  }

  return (
    <div className="shell">
      <header className="site-header">
        <div className="wrap header-row">
          <Link className="brand" href="/" onClick={reset}><span className="brand-icon"><PackageCheck size={21} aria-hidden /></span>Проверь свой товар</Link>
          <button className="link-button header-catalog" type="button" onClick={() => openCatalog()}>
            <BookOpen size={17} aria-hidden /> Каталог
          </button>
        </div>
      </header>

      <main className="wrap workspace">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">Маркировка по ПП № 1374</p>
          <h1 id="page-title">Нужна ли вашему товару маркировка?</h1>
          <p className="lede">Опишите изделие или найдите его в каталоге. Ответьте на уточнения и получите карточку с выводом и основанием.</p>
          <div className="intro-note"><ShieldCheck size={20} aria-hidden /> Бесплатно, без регистрации</div>
        </section>

        <section className="panel" aria-labelledby="panel-title" ref={panel} tabIndex={-1}>
          <div className="panel-head">
            <span className="panel-icon">{mode === "catalog" ? <BookOpen size={22} aria-hidden /> : <ClipboardCheck size={22} aria-hidden />}</span>
            <div>
              <h2 id="panel-title">{mode === "catalog" ? "Каталог товаров" : "Проверка изделия"}</h2>
              <p>{mode === "catalog" ? "29 позиций перечня" : "Демонстрационный режим"}</p>
            </div>
            {(mode === "catalog" || session) && (
              <button className="icon-button close" onClick={reset} aria-label="Начать новую проверку"><X size={21} /></button>
            )}
          </div>

          {mode === "catalog" ? (
            <div className="panel-body">
              <label className="field-label" htmlFor="catalog-search">Название или код</label>
              <div className="search-field"><Search size={19} aria-hidden />
                <input id="catalog-search" type="search" value={catalogQuery} onChange={event => setCatalogQuery(event.target.value)} placeholder="Например, кружка или 23.41.1" />
              </div>
              <div className="filters" aria-label="Группы каталога">
                <button type="button" aria-pressed={group === "all"} onClick={() => setGroup("all")}>Все</button>
                {(Object.entries(groups) as [Group, string][]).map(([id, label]) => (
                  <button type="button" key={id} aria-pressed={group === id} onClick={() => setGroup(id)}>{label}</button>
                ))}
              </div>
              {matches.length ? <ul className="catalog-list">
                {matches.map(row => (
                  <li key={row.id}>
                    <button type="button" onClick={() => start({ title: row.examples, row })}>
                      <strong>{row.examples}</strong>
                      <span>ТН ВЭД {row.tnved} · ОКПД 2 {row.okpd2}</span>
                      {row.review_flag && <span className="review-flag">Требуется сверка примечания</span>}
                    </button>
                  </li>
                ))}
              </ul> : <p role="status" className="muted">Совпадений нет. Попробуйте другое название или проверьте код.</p>}
            </div>
          ) : session && result ? (
            <div className="panel-body conversation">
              <div className="item-label">{session.title}</div>
              {answers.length > 0 && (
                <ol className="answers" aria-label="Ваши ответы">
                  {answers.map((answer, index) => {
                    const previous = session.demo && demoStep(session.demo, answers.slice(0, index));
                    if (!previous || previous.kind !== "question") return null;
                    return (
                      <li key={index}>
                        <span>{previous.text} <strong>{choices.find(choice => choice.value === answer)?.label}</strong></span>
                        <button type="button" className="link-button" aria-label={`Изменить ответ ${index + 1}`} onClick={() => {
                          setAnswers(answers.slice(0, index));
                          setOffer(false);
                        }}>Изменить</button>
                      </li>
                    );
                  })}
                </ol>
              )}
              {result.kind === "question" ? (
                <>
                  <p role="status" className="question">{result.text}</p>
                  {session.demo === "mug" && session.row && <p className="muted code-hint">ТН ВЭД {session.row.tnved} · ОКПД 2 {session.row.okpd2}</p>}
                  <div className="choice-row">
                    {choices.map(choice => (
                      <button type="button" className="secondary" key={choice.value} onClick={() => setAnswers([...answers, choice.value])}>{choice.label}</button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <article className={`result ${result.status}`} aria-live="polite">
                    <h3>{result.status === "manual" ? <HelpCircle size={22} aria-hidden /> : <CheckCircle2 size={22} aria-hidden />}{statuses[result.status]}</h3>
                    <p>{result.explanation}</p>
                    {result.stage && <p>{result.stage}</p>}
                    {session.row && <dl aria-label="Коды строки перечня">
                      <div><dt>ТН ВЭД ЕАЭС</dt><dd>{session.row.tnved.replace(/\s*<\d+>/g, "")}</dd></div>
                      <div><dt>ОКПД 2</dt><dd>{session.row.okpd2.replace(/\s*<\d+>/g, "")}</dd></div>
                    </dl>}
                    {session.row?.note && <p className="result-note">{session.row.note}</p>}
                    <p className="basis"><a href={sourceUrl} target="_blank" rel="noreferrer">{result.basis}</a><br />
                      Сверка текстовых копий · {new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" }).format(new Date(session.row?.checked_at ?? checkedAt))}</p>
                    <p className="result-note">Тестовая карточка. Применимость к вашему изделию требует сверки.</p>
                  </article>
                  <button type="button" className="primary offer-button" onClick={() => setOffer(!offer)} aria-expanded={offer} aria-controls="offer">Разобрать ассортимент за 990 ₽</button>
                  <div id="offer" className="offer" hidden={!offer}>
                    <p>В ручном разборе — выводы по каждому изделию, основания и план действий в PDF. Приём заказов откроется после подключения оплаты.</p>
                    <a href="/obrazec" target="_blank" rel="noreferrer">Посмотреть образец PDF</a>
                  </div>
                  <button type="button" className="link-button restart" onClick={reset}>Проверить другое изделие</button>
                </>
              )}
            </div>
          ) : (
            <div className="panel-body">
              <form onSubmit={submit}>
                <label className="field-label" htmlFor="product">Что вы хотите проверить?</label>
                <input className="product-input" id="product" value={query} onChange={event => setQuery(event.target.value)} placeholder="Название товара или код" maxLength={180} required />
                <button className="primary submit" type="submit"><Search size={18} aria-hidden /> Проверить товар</button>
              </form>
              <div className="entry-tools">
                <input ref={fileInput} type="file" accept="image/*" hidden onChange={event => {
                  if (event.currentTarget.files?.length) setPhotoFallback(true);
                  event.currentTarget.value = "";
                }} />
                <button className="link-button" type="button" onClick={() => fileInput.current?.click()}><Camera size={18} aria-hidden /> Добавить фото</button>
                <button className="link-button" type="button" onClick={() => openCatalog()}><BookOpen size={17} aria-hidden /> Выбрать из каталога</button>
              </div>
              {photoFallback && (
                <div className="fallback" role="status">
                  <p>Фото не распознано. В демонстрационном режиме фото остаётся на устройстве. Найдите изделие в каталоге или введите название.</p>
                  <button type="button" className="link-button" onClick={() => openCatalog()}>Открыть каталог</button>
                </div>
              )}
              <div className="example-block">
                <p>Попробуйте пример</p>
                <div className="examples">
                  {demos.map((demo, index) => {
                    const Icon = demoIcons[index];
                    return <button type="button" key={demo.id} onClick={() => startDemo(demo)}><Icon size={16} aria-hidden />{demo.title}</button>;
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="wrap footer">
        <span>Для самозанятых и небольших мастерских</span>
        <a href={sourceUrl} target="_blank" rel="noreferrer">Постановление № 1374</a>
      </footer>
    </div>
  );
}
