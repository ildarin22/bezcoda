"""Build the M12 sample. Run with Python and ReportLab installed."""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Table, TableStyle

output = Path(__file__).with_suffix(".pdf")
font_dir = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("DejaVu", str(font_dir / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DejaVuBold", str(font_dir / "DejaVuSans-Bold.ttf")))

ink = colors.HexColor("#18332E")
green = colors.HexColor("#286553")
muted = colors.HexColor("#475D56")
styles = {
    "title": ParagraphStyle("Title", fontName="DejaVuBold", fontSize=25,
                            leading=30, textColor=ink, spaceAfter=12),
    "section": ParagraphStyle("Section", fontName="DejaVuBold", fontSize=13,
                              leading=17, textColor=green, spaceBefore=13, spaceAfter=6),
    "body": ParagraphStyle("Body", fontName="DejaVu", fontSize=10, leading=15,
                           textColor=ink, spaceAfter=9),
    "small": ParagraphStyle("Small", fontName="DejaVu", fontSize=8.5, leading=12,
                            textColor=muted, spaceAfter=8, alignment=TA_LEFT),
    "cell": ParagraphStyle("Cell", fontName="DejaVu", fontSize=9, leading=13,
                           textColor=ink),
    "header": ParagraphStyle("Header", fontName="DejaVuBold", fontSize=9, leading=13,
                             textColor=colors.white),
}


def p(text, style="body"):
    return Paragraph(text, styles[style])


def table(header, rows, widths):
    cells = [[p(label, "header") for label in header]]
    cells.extend([p(value, "cell") for value in row] for row in rows)
    result = Table(cells, colWidths=widths, hAlign="LEFT", repeatRows=1)
    result.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), green),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#F0F6F2"), colors.white]),
        ("LINEBELOW", (0, 1), (-1, -1), 0.4, colors.HexColor("#CBDAD2")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("RIGHTPADDING", (0, 0), (-1, -1), 9),
    ]))
    return result


assortment = [
    ("В стеклянной банке", "20 шт.<br/>16 000 ₽", "Подлежит", "Готовая бытовая свеча. Строка свечей [1]."),
    ("Формовая, 25 г", "15 шт.<br/>9 000 ₽", "Подлежит", "Бытовая свеча. Вес сам по себе не даёт исключения [1]."),
    ("Чайная, алюминиевая круглая чаша 36 × 14 мм", "10 шт.<br/>4 000 ₽",
     "Возможно исключение", "Подтвердить, что воск может полностью растворяться при горении. П. 3, подп. «д» [1]."),
    ("Ароматическая в гипсовой ёмкости", "10 шт.<br/>8 000 ₽",
     "Нужна проверка", "Уточнить, продаётся готовая свеча, подсвечник или комплект. Код зависит от товара [1]."),
    ("Из вощины", "5 шт.<br/>3 000 ₽", "Подлежит", "В примере это бытовая свеча. Для культового или религиозного назначения есть исключение [1]."),
]

paths = [
    ("Сохранить НПД и изменить ассортимент",
     "Чайные свечи дают 4 000 ₽ в месяц, если подтверждено исключение. Из текущих 40 000 ₽ "
     "потребуется заместить до 36 000 ₽. Пересчитайте себестоимость и спрос перед сменой линейки."),
    ("Проверить ремесленное исключение",
     "Три обычные позиции дают 28 000 ₽ в месяц. Уточните в краевом Минкультуры, охватывает ли "
     "режим ваш вид деятельности и какие документы подтверждают исключение для этих свечей. "
     "До подтверждения считайте эти 28 000 ₽ выручкой под риском [2–3]."),
    ("Продолжить линейку как ИП на другом налоговом режиме",
     "До 40 000 ₽ выручки в месяц при прежних продажах. Если чисто для примера заложить "
     "3 000 ₽ дополнительных расходов в месяц и 5 ₽ на каждую из всех 60 единиц, получится "
     "3 300 ₽ дополнительных расходов. Подставьте свои предложения по оборудованию, сервисам "
     "и расходникам. Налоги и взносы посчитайте отдельно для выбранного режима [4]."),
    ("Разобраться с остатками перед изменением линейки",
     "Пример: 20 баночных свечей по 800 ₽ — это 16 000 ₽ выручки при продаже всей партии "
     "по текущей цене. Запишите дату изготовления и количество. Возможность продажи остатков "
     "на вашем режиме подтвердите отдельно до начала распродажи [1, 4]."),
]

story = [
    p("Образец платного разбора · Краснодарский край", "small"),
    p("Как сохранить продажи<br/>свечей после 1 апреля", "title"),
    p("Самозанятый свечник · 5 позиций · 60 изделий и 40 000 ₽ выручки в месяц. "
      "Продажи и характеристики в примере условные."),
    p("Что видно по ассортименту", "section"),
    p("Три обычные свечи дают 28 000 ₽ в месяц. Для чайной свечи возможно исключение. "
      "По гипсовой позиции нужен точный состав предложения."),
    table(("Изделие", "В месяц", "Оценка", "Основание или уточнение"), assortment,
          (137, 72, 105, 197)),
    p("Для обычных свечей в перечне указаны ТН ВЭД ЕАЭС 3406 00 000 0 и ОКПД 2 "
      "32.99.54.000. Оценка относится к новым товарам с 1 апреля 2027 года, когда "
      "ремесленное и другие исключения не подтверждены [1].", "small"),
    p("Что сделать на этой неделе", "section"),
    p("Проверьте условие о воске для чайной свечи. Пришлите фото, описание упаковки и комплект "
      "поставки гипсовой позиции. Запросите у Минкультуры края подтверждение по вашему виду "
      "ремесла. Эти три ответа определят, какую часть ассортимента можно сохранить."),
    PageBreak(),
    p("Варианты для мастера", "title"),
    p("Сравните выручку, которую сохраняет каждый вариант, и расходы на переход. "
      "Цифры показывают метод расчёта для этого примера."),
    table(("Что можно сделать", "Что это даёт в примере"), paths, (164, 347)),
    p("Даты, которые влияют на решение", "section"),
    p("1 марта 2027 г. — начало регистрации участников. 1 апреля 2027 г. — маркировка "
      "при вводе новых товаров в оборот. Для остатков, произведённых или ввезённых по "
      "31 марта 2027 г., постановление отдельно указывает 1 октября 2027 г. для оборота, "
      "1 июня 2028 г. для вывода из оборота и 31 июля 2028 г. для хранения, перевозки "
      "и маркировки при соблюдении установленных условий [1].", "small"),
    p("Источники и ограничения", "section"),
    p('[1] <link href="https://rulaws.ru/goverment/Postanovlenie-Pravitelstva-RF-ot-21.10.2026-N-1374/" color="#286553">'
      'ПП № 1374</link> (п. 2, 3, 6 постановления, п. 3 Правил и приложение). '
      '[2] <link href="https://base.garant.ru/36903589/" color="#286553">Закон края № 2357-КЗ</link>. '
      '[3] <link href="https://base.garant.ru/414785291/" color="#286553">Приказ Минкультуры края № 306</link>. '
      '[4] <link href="https://www.nalog.gov.ru/html/sites/www.rn53.nalog.ru/media/2020/NPD.pdf" color="#286553">'
      'ФНС о НПД</link> (ч. 2 ст. 4 закона № 422-ФЗ).', "small"),
    p("Информационная консультация. Для реального заказа требуется сверка документов и фактов "
      "по изделию. Федеральные правила сверены 27 ноября 2026 г. по текстовой копии. "
      "Применимость краевого исключения к свечам требует подтверждения.", "small"),
]


def footer(canvas, document):
    canvas.setStrokeColor(colors.HexColor("#CBDAD2"))
    canvas.line(42, 39, 553, 39)
    canvas.setFont("DejaVu", 8)
    canvas.setFillColor(muted)
    canvas.drawString(42, 25, "Проверь свой товар · образец")
    canvas.drawRightString(553, 25, str(document.page))


if __name__ == "__main__":
    document = SimpleDocTemplate(str(output), leftMargin=42, rightMargin=42,
                                 topMargin=42, bottomMargin=52,
                                 title="Образец разбора пяти свечей",
                                 author="Проверь свой товар")
    document.build(story, onFirstPage=footer, onLaterPages=footer)
