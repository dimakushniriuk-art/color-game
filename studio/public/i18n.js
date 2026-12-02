/* Studio i18n: English / Italian / Russian. Plain JS, no dependencies.
 * - window.t(key, params), window.I18N { lang, setLang, apply, onChange, ... }
 * - static HTML: data-i18n (text), data-i18n-html (markup), data-i18n-placeholder, data-i18n-title, data-i18n-aria
 * - language kept in localStorage "cg_lang" ("en" | "it" | "ru"), synced across tabs/iframes via the "storage" event
 * Dictionary format: "key": [en, it, ru]  ({name} placeholders; param values may be I18N.K(key, params) or I18N.N(number)). */
(function () {
  "use strict";
  var LANGS = ["en", "it", "ru"];
  var NAMES = { en: "English", it: "Italiano", ru: "Русский" };
  var LOCALES = { en: "en-GB", it: "it-IT", ru: "ru-RU" };
  var D = {};
  function add(o) { for (var k in o) D[k] = o[k]; }

  /* ---------- common + team.js ---------- */
  add({
    "common.brand": ["Coloring <span>Art</span>", "Arte <span>da colorare</span>", "Раскраски <span>из искусства</span>"],
    "common.password": ["Password", "Password", "Пароль"],
    "common.appPassword": ["app password", "password app", "пароль приложения"],
    "common.passwordLc": ["password", "password", "пароль"],
    "common.verify": ["Check", "Verifica", "Проверить"],
    "common.download": ["Download", "Scarica", "Скачать"],
    "common.printA4": ["Print A4", "Stampa A4", "Печать A4"],
    "common.pwWrong": ["✕ wrong password", "✕ password errata", "✕ неверный пароль"],
    "common.connected": ["✓ connected", "✓ collegato", "✓ подключено"],
    "common.noServer": ["server unreachable", "server non raggiungibile", "сервер недоступен"],
    "team.admin": ["⚙ Admin", "⚙ Admin", "⚙ Админка"],
    "team.webApp": ["🌐 Web App", "🌐 Web App", "🌐 Веб-приложение"],
    "team.demo": ["📱 Demo", "📱 Demo", "📱 Демо"],
    "team.logout": ["Log out", "Esci", "Выйти"],
    "team.email": ["team email", "email del team", "почта команды"],
    "team.login": ["Log in", "Entra", "Войти"],
    "team.orStudioPw": ["or Studio password:", "oppure password Studio:", "или пароль Студии:"],
    "team.badCreds": ["wrong email or password", "email o password errate", "неверная почта или пароль"]
  });

  /* ---------- progress messages coming from the workers (Italian originals) ---------- */
  add({
    "w.readLines": ["Reading the lines…", "Lettura delle linee…", "Чтение линий…"],
    "w.closeGaps": ["Closing open lines…", "Chiusura delle linee aperte…", "Замыкание разомкнутых линий…"],
    "w.findZones": ["Finding closed zones…", "Ricerca delle zone chiuse…", "Поиск замкнутых зон…"],
    "w.lights": ["Analysing lights and shadows…", "Analisi di luci e ombre…", "Анализ света и теней…"],
    "w.reduce": ["Reducing the palette…", "Riduzione della tavolozza…", "Сокращение палитры…"],
    "w.fill": ["Filling under the lines…", "Riempimento sotto le linee…", "Заливка под линиями…"],
    "w.numbers": ["Placing the numbers…", "Posizione dei numeri…", "Расстановка номеров…"],
    "w.convert": ["Converting colors…", "Conversione colori…", "Преобразование цветов…"],
    "w.soften": ["Light smoothing…", "Ammorbidimento leggero…", "Лёгкое сглаживание…"],
    "w.simplify": ["Simplifying the shapes…", "Semplificazione delle forme…", "Упрощение форм…"],
    "w.cleanEdges": ["Cleaning the edges…", "Pulizia dei bordi…", "Очистка границ…"],
    "w.snap": ["Aligning the pieces to the sketch lines…", "Allineo i pezzi alle linee dello sketch…", "Подгонка фрагментов под линии наброска…"],
    "w.merge": ["Merging neighbouring pieces of the same color…", "Unisco i pezzi vicini dello stesso colore…", "Объединение соседних фрагментов одного цвета…"],
    "w.softEdges": ["Smoothing the piece edges…", "Ammorbidisco i bordi dei pezzi…", "Сглаживание границ фрагментов…"],
    "w.done": ["Done", "Fatto", "Готово"],
    "w.align": ["Alignment: level {n}/2…", "Allineamento: livello {n}/2…", "Выравнивание: уровень {n}/2…"],
    "w.dominant": ["Dominant color of {n} zones…", "Colore prevalente di {n} zone…", "Преобладающий цвет {n} зон…"],
    "w.iter": ["{name}: iteration {n}/8…", "{name}: iterazione {n}/8…", "{name}: итерация {n}/8…"],
    "w.finePal": ["Fine palette", "Tavolozza fine", "Тонкая палитра"],
    "w.shapes": ["Shapes", "Forme", "Формы"],
    "w.small": ["Pieces too small: merging ({n})…", "Pezzi troppo piccoli: unione ({n})…", "Слишком мелкие фрагменты: объединение ({n})…"],
    "w.try": ["Trying settings: {n}/{tot}…", "Provo le impostazioni: {n}/{tot}…", "Пробую настройки: {n}/{tot}…"]
  });

  /* ---------- index.html (Laboratorio): static texts ---------- */
  add({
    "ix.pageTitle": ["Coloring Art — Lab", "Arte da colorare — Laboratorio", "Раскраски из искусства — Лаборатория"],
    "ix.lab": ["lab", "laboratorio", "лаборатория"],
    "ix.navApp": ["🎨 Coloring App", "🎨 App Colora", "🎨 Приложение-раскраска"],
    "ix.navPuzzle": ["Puzzle without AI", "Puzzle senza AI", "Пазл без ИИ"],
    "ix.navAi": ["Simple AI", "AI semplice", "Простой ИИ"],
    "ix.s1.title": ["Upload the photo", "Carica la foto", "Загрузите фото"],
    "ix.s1.empty": ["Drop the artwork here<br>or use the button", "Trascina qui l'opera<br>oppure usa il pulsante", "Перетащите сюда картину<br>или нажмите кнопку"],
    "ix.s1.pick": ["📂 Choose image…", "📂 Scegli immagine…", "📂 Выбрать изображение…"],
    "ix.s1.autoFrame": ["⚡ Remove the frame (auto)", "⚡ Togli la cornice (auto)", "⚡ Убрать раму (авто)"],
    "ix.s1.autoFrameT": ["Automatically finds the frame or uniform border around the painting and removes it", "Trova da sola la cornice o il bordo uniforme attorno al quadro e lo toglie", "Сам находит раму или ровную кайму вокруг картины и убирает её"],
    "ix.s1.noImage": ["No image", "Nessuna immagine", "Нет изображения"],
    "ix.s1.info": ["{name} · original {w}×{h} · {crop}format {ratio} ({bw}×{bh})", "{name} · originale {w}×{h} · {crop}formato {ratio} ({bw}×{bh})", "{name} · оригинал {w}×{h} · {crop}формат {ratio} ({bw}×{bh})"],
    "ix.s1.cropped": ["cropped · ", "ritagliata · ", "обрезано · "],
    "ix.s1.note": ["The crop shows on the painting right away; with \"Apply\" the sketch starts again (Gemini request).", "Il ritaglio si vede subito sul quadro; con \"Applica\" riparte lo sketch (richiesta a Gemini).", "Обрезка сразу видна на картине; после «Применить» набросок создаётся заново (запрос к Gemini)."],
    "ix.crop.legend": ["Crop <small>drag on the painting or type the values</small>", "Ritaglio <small>trascina sul quadro o scrivi i valori</small>", "Обрезка <small>выделите область на картине или введите значения</small>"],
    "ix.crop.leftT": ["Left edge of the crop", "Bordo sinistro del ritaglio", "Левый край обрезки"],
    "ix.crop.left": ["From left", "Da sinistra", "Слева"],
    "ix.crop.topT": ["Top edge of the crop", "Bordo alto del ritaglio", "Верхний край обрезки"],
    "ix.crop.top": ["From top", "Dall'alto", "Сверху"],
    "ix.crop.widthT": ["Width of the crop", "Larghezza del ritaglio", "Ширина обрезки"],
    "ix.crop.width": ["Width", "Larghezza", "Ширина"],
    "ix.crop.heightT": ["Height of the crop", "Altezza del ritaglio", "Высота обрезки"],
    "ix.crop.height": ["Height", "Altezza", "Высота"],
    "ix.crop.apply": ["✂ Apply crop", "✂ Applica ritaglio", "✂ Применить обрезку"],
    "ix.crop.reset": ["↺ Whole image", "↺ Immagine intera", "↺ Всё изображение"],
    "ix.fmt.legend": ["Format <small>the Gemini sketch comes out in this format</small>", "Formato <small>lo sketch di Gemini esce in questo formato</small>", "Формат <small>набросок Gemini создаётся в этом формате</small>"],
    "ix.fmt.label": ["Format", "Formato", "Формат"],
    "ix.fmt.auto": ["Automatic (closest)", "Automatico (il più vicino)", "Автоматически (ближайший)"],
    "ix.s2.title": ["Sketch with Gemini", "Sketch con Gemini", "Набросок через Gemini"],
    "ix.s2.empty": ["The black and white sketch will appear here", "Qui comparirà lo sketch in bianco e nero", "Здесь появится чёрно-белый набросок"],
    "ix.s2.drawing": ["Gemini is drawing… (20–60 s)", "Gemini sta disegnando… (20–60 s)", "Gemini рисует… (20–60 с)"],
    "ix.s2.drawingN": ["Gemini is drawing {n} variants… (20–60 s)", "Gemini disegna {n} varianti… (20–60 s)", "Gemini рисует вариантов: {n}… (20–60 с)"],
    "ix.s2.comparing": ["Gemini is comparing the variants with the original…", "Gemini confronta le varianti con l'originale…", "Gemini сравнивает варианты с оригиналом…"],
    "ix.s2.measuring": ["Measuring which one matches the original best…", "Misuro quale coincide meglio con l'originale…", "Измеряю, какой вариант ближе к оригиналу…"],
    "ix.s2.auto": ["⚡ Best sketch (auto)", "⚡ Sketch migliore (auto)", "⚡ Лучший набросок (авто)"],
    "ix.s2.autoT": ["Generates several variants and picks the best one (Gemini compares them with the original)", "Genera più varianti e sceglie la migliore (Gemini le confronta con l'originale)", "Создаёт несколько вариантов и выбирает лучший (Gemini сравнивает их с оригиналом)"],
    "ix.s2.gen": ["✎ Generate sketch", "✎ Genera sketch", "✎ Создать набросок"],
    "ix.s2.info": ["{pre}{model} · {res} · format {ratio} · {w}×{h}", "{pre}{model} · {res} · formato {ratio} · {w}×{h}", "{pre}{model} · {res} · формат {ratio} · {w}×{h}"],
    "ix.s2.variantOf": ["variant {i} of {n} · ", "variante {i} di {n} · ", "вариант {i} из {n} · "],
    "ix.variant": ["Variant {n}", "Variante {n}", "Вариант {n}"],
    "ix.gem.legend": ["Gemini <small>applies to all Gemini requests</small>", "Gemini <small>vale per tutte le richieste a Gemini</small>", "Gemini <small>действует для всех запросов к Gemini</small>"],
    "ix.gem.model": ["Model", "Modello", "Модель"],
    "ix.gem.m1": ["Nano Banana 2.1 (recommended)", "Nano Banana 2.1 (consigliato)", "Nano Banana 2.1 (рекомендуется)"],
    "ix.gem.m2": ["Nano Banana Pro (more precise, costs more)", "Nano Banana Pro (più preciso, costa di più)", "Nano Banana Pro (точнее, но дороже)"],
    "ix.gem.m4": ["Nano Banana 2 Lite (cheap)", "Nano Banana 2 Lite (economico)", "Nano Banana 2 Lite (дёшево)"],
    "ix.gem.res": ["Resolution", "Risoluzione", "Разрешение"],
    "ix.gem.r1": ["1K (cheap)", "1K (economica)", "1K (дёшево)"],
    "ix.gem.r2": ["2K (A4 print)", "2K (stampa A4)", "2K (печать A4)"],
    "ix.gem.r4": ["4K (expensive)", "4K (costosa)", "4K (дорого)"],
    "ix.gem.variantsT": ["How many variants to generate together with 'Generate sketch' (auto makes at least 3)", "Quante varianti generare insieme con 'Genera sketch' (l'auto ne fa almeno 3)", "Сколько вариантов создавать сразу по кнопке «Создать набросок» (авто делает не меньше 3)"],
    "ix.gem.variants": ["Variants", "Varianti", "Варианты"],
    "ix.gem.autoStartT": ["As soon as you upload the photo the sketch starts, then the segmentation", "Appena carichi la foto parte lo sketch, poi la segmentazione", "Сразу после загрузки фото запускается набросок, затем сегментация"],
    "ix.gem.autoStart": ["Start automatically after the photo", "Parti da solo dopo la foto", "Запускать автоматически после фото"],
    "ix.s2.upload": ["Upload my own sketch…", "Carica il mio sketch…", "Загрузить свой набросок…"],
    "ix.s2.prompt": ["Prompt 1 — sketch (drawing style)", "Prompt 1 — sketch (stile del disegno)", "Промпт 1 — набросок (стиль рисунка)"],
    "ix.s3.title": ["Segmentation and colors", "Segmentazione e colori", "Сегментация и цвета"],
    "ix.s3.local": ["local computation", "calcolo locale", "локальный расчёт"],
    "ix.s3.empty": ["Computed after the sketch (step 2): the original split into pieces with the dominant color, with the sketch on top", "Si calcola dopo lo sketch (passo 2): l'originale diviso in pezzi col colore prevalente, con lo sketch sopra", "Рассчитывается после наброска (шаг 2): оригинал, разбитый на фрагменты с преобладающим цветом, с наброском сверху"],
    "ix.waitSketch": ["Waiting for the sketch (step 2)…", "In attesa dello sketch (passo 2)…", "Ожидание наброска (шаг 2)…"],
    "ix.s3.working": ["Segmentation…", "Segmentazione…", "Сегментация…"],
    "ix.s3.auto": ["⚡ Best settings (auto)", "⚡ Impostazioni migliori (auto)", "⚡ Лучшие настройки (авто)"],
    "ix.s3.autoT": ["Tries many combinations on the image and picks the most faithful settings (with the password, Gemini chooses among the best 3)", "Prova molte combinazioni sull'immagine e sceglie le impostazioni più fedeli (con la password, Gemini sceglie tra le 3 migliori)", "Перебирает много комбинаций на изображении и выбирает самые точные настройки (с паролем Gemini выбирает из 3 лучших)"],
    "ix.s3.advice": ["✨ Gemini's advice", "✨ Consiglio di Gemini", "✨ Совет Gemini"],
    "ix.s3.adviceT": ["Gemini looks at the result and suggests corrections (the colors stay the real ones)", "Gemini guarda il risultato e suggerisce correzioni (i colori restano quelli reali)", "Gemini смотрит на результат и предлагает правки (цвета остаются настоящими)"],
    "ix.s3.defaults": ["↺ Recommended values", "↺ Valori consigliati", "↺ Рекомендуемые значения"],
    "ix.s3.defaultsT": ["Resets the sliders to balanced, faithful values", "Riporta i cursori a valori equilibrati e fedeli", "Возвращает ползунки к сбалансированным и точным значениям"],
    "ix.pieces.legend": ["Pieces <small>updates as you move</small>", "Pezzi <small>si aggiorna mentre muovi</small>", "Фрагменты <small>обновляется при движении ползунка</small>"],
    "ix.pieces.colorsT": ["How many real colors the drawing may use", "Quanti colori reali può usare il disegno", "Сколько реальных цветов может использовать рисунок"],
    "ix.pieces.colors": ["Colors", "Colori", "Цвета"],
    "ix.pieces.detailT": ["Higher = more articulated shapes", "Più alto = forme più articolate", "Больше = более сложные формы"],
    "ix.pieces.detail": ["Shape detail", "Dettaglio delle forme", "Детализация форм"],
    "ix.pieces.minT": ["No piece smaller than this % of the image", "Nessun pezzo più piccolo di questa % dell'immagine", "Ни один фрагмент не меньше этого % изображения"],
    "ix.pieces.min": ["Minimum piece", "Pezzo minimo", "Мин. фрагмент"],
    "ix.pieces.smoothT": ["Softens gradients before splitting", "Ammorbidisce le sfumature prima di dividere", "Смягчает градиенты перед разбиением"],
    "ix.pieces.smooth": ["Smoothness", "Morbidezza", "Мягкость"],
    "ix.pieces.followT": ["How many sketch lines become boundaries (even the shortest ones at high values)", "Quante linee dello sketch diventano confini (anche le più corte con valori alti)", "Сколько линий наброска становятся границами (при высоких значениях даже самые короткие)"],
    "ix.pieces.follow": ["Follow the sketch", "Segui lo sketch", "Следовать наброску"],
    "ix.pieces.thin": ["No thin strips (minimum thickness)", "Niente strisce sottili (spessore minimo)", "Без тонких полосок (минимальная толщина)"],
    "ix.face.legend": ["Face <small>smaller pieces allowed</small>", "Viso <small>pezzi più piccoli ammessi</small>", "Лицо <small>допускаются более мелкие фрагменты</small>"],
    "ix.face.minT": ["In face zones pieces can go down to this %", "Nelle zone viso i pezzi possono scendere fino a questa %", "В зонах лица фрагменты могут быть уменьшены до этого %"],
    "ix.face.min": ["Minimum piece in the face", "Pezzo minimo nel viso", "Мин. фрагмент на лице"],
    "ix.face.find": ["🔍 Find the face (Gemini)", "🔍 Trova il viso (Gemini)", "🔍 Найти лицо (Gemini)"],
    "ix.face.findT": ["Gemini finds the faces in the artwork", "Gemini trova i visi nell'opera", "Gemini находит лица на картине"],
    "ix.face.mark": ["▭ Mark by hand", "▭ Segna a mano", "▭ Отметить вручную"],
    "ix.face.markT": ["Drag a rectangle over the face in the box above", "Trascina un rettangolo sul viso nel riquadro qui sopra", "Выделите прямоугольник на лице в окне выше"],
    "ix.face.clear": ["✕ Remove", "✕ Togli", "✕ Убрать"],
    "ix.view.legend": ["View <small>display only, instant</small>", "Vista <small>solo come si vede, istantaneo</small>", "Вид <small>только отображение, мгновенно</small>"],
    "ix.view.show": ["Show", "Mostra", "Показать"],
    "ix.view.pieces": ["Pieces with the dominant color", "Pezzi col colore prevalente", "Фрагменты с преобладающим цветом"],
    "ix.view.fine": ["Pixels with the dominant color (finer)", "Pixel col colore prevalente (più fine)", "Пиксели с преобладающим цветом (точнее)"],
    "ix.view.realT": ["Preview only: shows the light of the original inside the pieces", "Solo anteprima: mostra la luce dell'originale dentro i pezzi", "Только предпросмотр: показывает свет оригинала внутри фрагментов"],
    "ix.view.real": ["Realism (lights and shadows)", "Realismo (luci e ombre)", "Реализм (свет и тени)"],
    "ix.view.sketch": ["Sketch", "Sketch", "Набросок"],
    "ix.view.borders": ["Piece outlines", "Contorni dei pezzi", "Контуры фрагментов"],
    "ix.s3.recalc": ["Recalculate", "Ricalcola", "Пересчитать"],
    "ix.s3.load": ["Upload…", "Carica…", "Загрузить…"],
    "ix.s3.note": ["No invented colors: all colors come from the pixels of the original and are assigned to the sketch zones.", "Nessun colore inventato: tutti i colori vengono dai pixel dell'originale e vengono assegnati alle zone dello sketch.", "Никаких выдуманных цветов: все цвета берутся из пикселей оригинала и назначаются зонам наброска."],
    "ix.s3.gemOutlines": ["also the outlines drawn by Gemini (boundaries only, not colors)", "anche i contorni disegnati da Gemini (solo i confini, non i colori)", "также контуры, нарисованные Gemini (только границы, не цвета)"],
    "ix.s3.gemOutlinesOff": ["remove Gemini outlines", "togli contorni Gemini", "убрать контуры Gemini"],
    "ix.alt.summary": ["Alternative with Gemini (redraws the image: not faithful)", "Alternativa con Gemini (ridisegna l'immagine: non fedele)", "Альтернатива через Gemini (перерисовывает изображение: неточно)"],
    "ix.alt.useSketch": ["Use the sketch from step 1 as a guide", "Usa lo sketch del passo 1 come guida", "Использовать набросок из шага 1 как подсказку"],
    "ix.alt.gen": ["Generate with Gemini", "Genera con Gemini", "Создать через Gemini"],
    "ix.s4.title": ["Color — tap a zone with the right color: the piece of the original appears", "Colora — tocca una zona col colore giusto: appare il pezzo dell'originale", "Раскрашивайте — коснитесь зоны правильным цветом: появится кусочек оригинала"],
    "ix.s4.frameTitle": ["Color", "Colora", "Раскраска"],
    "ix.s4.empty": ["The drawing to color will appear here when sketch and segmentation are ready.", "Qui comparirà il disegno da colorare quando sketch e segmentazione sono pronti.", "Здесь появится рисунок для раскрашивания, когда будут готовы набросок и сегментация."],
    "ix.s4.zonesT": ["Which zones get colored", "Quali zone si colorano", "Какие зоны раскрашиваются"],
    "ix.s4.zSeg": ["Zones = segmentation pieces (step 3)", "Zone = pezzi della segmentazione (passo 3)", "Зоны = фрагменты сегментации (шаг 3)"],
    "ix.s4.zSketch": ["Zones = sketch areas (step 2)", "Zone = aree dello sketch (passo 2)", "Зоны = области наброска (шаг 2)"],
    "ix.s4.lines": ["Overlay the sketch lines", "Sovrapponi le linee dello sketch", "Наложить линии наброска"],
    "ix.s4.full": ["Open full screen", "Apri a schermo intero", "Открыть на весь экран"],
    "ix.s4.send": ["📤 Send to admin", "📤 Invia all'admin", "📤 Отправить в админку"],
    "ix.s4.zip": ["⬇ Save zip", "⬇ Salva zip", "⬇ Сохранить zip"],
    "ix.s4.zipT": ["Downloads to your computer the same package that is sent to the admin", "Scarica sul computer lo stesso pacchetto che si invia all'admin", "Скачивает на компьютер тот же пакет, который отправляется в админку"],
    "ix.s4.openAdmin": ["Open the admin →", "Apri l'admin →", "Открыть админку →"],
    "ix.s4.regen": ["Rebuild from step 3", "Ricrea dal passo 3", "Пересоздать из шага 3"],
    "ix.s4.menuNote": ["In the app's ⋯ menu: \"Reveal the original\" or flat color, \"only the right color\", numbers.", "Nel menu ⋯ dell'app: \"Rivela l'originale\" oppure colore piatto, \"solo il colore giusto\", numeri.", "В меню ⋯ приложения: «Показывать оригинал» или плоский цвет, «только правильный цвет», номера."],
    "ix.adv.summary": ["Advanced options: alignment, zones and colors, numbers, printing and packages", "Opzioni avanzate: allineamento, zone e colori, numeri, stampa e pacchetti", "Расширенные настройки: выравнивание, зоны и цвета, номера, печать и пакеты"],
    "ix.ov.title": ["Sketch + real overlay", "Sovrapposizione sketch + reale", "Наложение наброска и оригинала"],
    "ix.ov.empty": ["The sketch is needed (step 1)", "Serve lo sketch (passo 1)", "Нужен набросок (шаг 1)"],
    "ix.ov.opacity": ["Sketch transparency", "Trasparenza sketch", "Прозрачность наброска"],
    "ix.ov.source": ["Color source", "Fonte dei colori", "Источник цветов"],
    "ix.ov.srcSeg": ["Segmented (step 3)", "Segmentata (passo 3)", "Сегментированное (шаг 3)"],
    "ix.ov.srcOrig": ["Real image", "Immagine reale", "Реальное изображение"],
    "ix.ov.dx": ["Shift X", "Sposta X", "Сдвиг X"],
    "ix.ov.dy": ["Shift Y", "Sposta Y", "Сдвиг Y"],
    "ix.ov.scale": ["Scale", "Scala", "Масштаб"],
    "ix.ov.reset": ["Reset alignment", "Azzera allineamento", "Сбросить выравнивание"],
    "ix.ov.auto": ["Align automatically", "Allinea automaticamente", "Выровнять автоматически"],
    "ix.ov.note": ["If the lines do not match the painting, fix them with Shift/Scale while looking at this preview.", "Se le linee non coincidono con il quadro, correggi con Sposta/Scala guardando questa anteprima.", "Если линии не совпадают с картиной, поправьте их сдвигом и масштабом, глядя на этот предпросмотр."],
    "ix.dom.title": ["Dominant colors", "Colori prevalenti", "Преобладающие цвета"],
    "ix.dom.empty": ["Here each sketch zone takes the color that dominates in the real image", "Qui ogni zona dello sketch prende il colore che prevale nell'immagine reale", "Здесь каждая зона наброска получает цвет, преобладающий на реальном изображении"],
    "ix.dom.working": ["Computing…", "Calcolo…", "Расчёт…"],
    "ix.dom.maxColors": ["Maximum colors", "Massimo colori", "Макс. цветов"],
    "ix.dom.threshold": ["Line threshold", "Soglia linee", "Порог линий"],
    "ix.dom.close": ["Close line gaps", "Chiudi buchi linee", "Закрыть дыры в линиях"],
    "ix.dom.gap": ["Join open lines (px)", "Collega linee aperte (px)", "Соединить разомкнутые линии (px)"],
    "ix.dom.palette": ["Palette", "Tavolozza", "Палитра"],
    "ix.dom.palFree": ["Free colors (from the image)", "Colori liberi (dall'immagine)", "Свободные цвета (из изображения)"],
    "ix.dom.palMine": ["My box…", "La mia scatola…", "Мой набор…"],
    "ix.dom.minArea": ["Minimum zone (px)", "Zona minima (px)", "Мин. зона (px)"],
    "ix.dom.tones": ["Shades (tones per zone)", "Sfumature (toni per zona)", "Оттенки (тонов на зону)"],
    "ix.dom.view": ["Colored view", "Vista colorata", "Цветной вид"],
    "ix.dom.viewFlat": ["Flat (one color per zone)", "Piatta (un colore per zona)", "Плоский (один цвет на зону)"],
    "ix.dom.viewSoft": ["Soft (real gradients)", "Morbida (sfumature reali)", "Мягкий (реальные градиенты)"],
    "ix.box.summary": ["My pencil box (choose the ones you have)", "La mia scatola di matite (scegli quelle che hai)", "Мой набор карандашей (отметьте те, что у вас есть)"],
    "ix.box.all": ["All", "Tutte", "Все"],
    "ix.box.none": ["None", "Nessuna", "Ни одного"],
    "ix.box.count": ["{n} pencils chosen", "{n} matite scelte", "Выбрано карандашей: {n}"],
    "ix.dom.linesOn": ["Show the lines above the colors", "Mostra le linee sopra i colori", "Показывать линии поверх цветов"],
    "ix.dom.detect": ["Detect colors", "Rileva colori", "Определить цвета"],
    "ix.dom.gemColor": ["Color with Gemini", "Colora con Gemini", "Раскрасить через Gemini"],
    "ix.dom.gemColorT": ["Alternative: has Gemini color the sketch", "Alternativa: fa colorare lo sketch a Gemini", "Альтернатива: Gemini раскрашивает набросок"],
    "ix.dom.prompt3": ["Prompt 3 — coloring with Gemini (alternative)", "Prompt 3 — colorazione con Gemini (alternativa)", "Промпт 3 — раскраска через Gemini (альтернатива)"],
    "ix.num.title": ["To color with numbers", "Da colorare con numeri", "Раскраска по номерам"],
    "ix.num.empty": ["The sketch with the color number in each zone will appear here", "Qui comparirà lo sketch con il numero del colore in ogni zona", "Здесь появится набросок с номером цвета в каждой зоне"],
    "ix.num.style": ["Page style", "Stile pagina", "Стиль страницы"],
    "ix.num.styleLines": ["Lines + numbers", "Linee + numeri", "Линии + номера"],
    "ix.num.styleGray": ["Grayscale (shadow guide)", "Scala di grigi (guida delle ombre)", "Оттенки серого (подсказка по теням)"],
    "ix.num.toneLines": ["Shade lines", "Linee delle sfumature", "Линии оттенков"],
    "ix.num.dashed": ["Dashed", "Tratteggiate", "Пунктирные"],
    "ix.num.lightGray": ["Light gray", "Grigio chiaro", "Светло-серые"],
    "ix.num.hidden": ["Hidden", "Nascoste", "Скрытые"],
    "ix.num.numbers": ["Numbers in the zones", "Numeri nelle zone", "Номера в зонах"],
    "ix.num.size": ["Number size", "Grandezza numeri", "Размер номеров"],
    "ix.num.printLegend": ["Print legend", "Stampa legenda", "Печать легенды"],
    "ix.num.svg": ["Download SVG (vector)", "Scarica SVG (vettoriale)", "Скачать SVG (вектор)"],
    "ix.num.pdf": ["Download A4 PDF", "Scarica PDF A4", "Скачать PDF A4"],
    "ix.num.pack": ["⬇ Download package for the app (.zip)", "⬇ Scarica pacchetto per app (.zip)", "⬇ Скачать пакет для приложения (.zip)"],
    "ix.num.app": ["🎨 Color in the app", "🎨 Colora nell'app", "🎨 Раскрасить в приложении"],
    "ix.num.note": ["The package contains all the images, the zone map, the palette and a data file (JSON) ready for a coloring app.", "Il pacchetto contiene tutte le immagini, la mappa delle zone, la tavolozza e un file dati (JSON) pronto per un'app di colorazione.", "Пакет содержит все изображения, карту зон, палитру и файл данных (JSON), готовый для приложения-раскраски."],
    "ix.leg.title": ["Color legend", "Legenda colori", "Легенда цветов"],
    "ix.leg.empty": ["After \"Detect colors\" you will find the numbered colors here (1 = the most used).", "Dopo \"Rileva colori\" qui trovi i colori numerati (1 = il più usato).", "После «Определить цвета» здесь появятся пронумерованные цвета (1 = самый часто используемый)."],
    "ix.leg.info": ["— {n} colors, {R} zones", "— {n} colori, {R} zone", "— цветов: {n}, зон: {R}"],
    "ix.leg.pct": ["{p}% of the image", "{p}% dell'immagine", "{p}% изображения"],
    "ix.leg.printTitle": ["color legend ({n})", "legenda colori ({n})", "легенда цветов ({n})"],
    "ix.leg.pdfTitle": ["color legend", "legenda colori", "легенда цветов"],
    "ix.leg.pdfInfo": ["{n} colors · {R} zones", "{n} colori · {R} zone", "цветов: {n} · зон: {R}"],
    "ix.gal.title": ["Gallery", "Galleria", "Галерея"],
    "ix.gal.sub": ["artworks saved in this browser (reopening them costs nothing)", "opere salvate in questo browser (riaprirle non costa nulla)", "работы, сохранённые в этом браузере (повторное открытие бесплатно)"],
    "ix.gal.save": ["Save the current artwork", "Salva l'opera attuale", "Сохранить текущую работу"],
    "ix.gal.auto": ["Save automatically after each Gemini sketch", "Salva da sola dopo ogni sketch Gemini", "Сохранять автоматически после каждого наброска Gemini"],
    "ix.gal.batch": ["Process in batch…", "Elabora in serie…", "Обработать пачкой…"],
    "ix.gal.batchZip": ["download the package of each artwork", "scarica il pacchetto di ogni opera", "скачивать пакет каждой работы"],
    "ix.gal.none": ["No artwork saved.", "Nessuna opera salvata.", "Нет сохранённых работ."],
    "ix.gal.open": ["Open", "Apri", "Открыть"],
    "ix.gal.delete": ["Delete", "Elimina", "Удалить"],
    "ix.gal.noSketch": ["no sketch", "senza sketch", "без наброска"],
    "ix.pm.summary": ["Prompt management: export, import, reset", "Gestione prompt: esporta, importa, ripristina", "Управление промптами: экспорт, импорт, сброс"],
    "ix.pm.export": ["Export my prompts (.json)", "Esporta i miei prompt (.json)", "Экспортировать мои промпты (.json)"],
    "ix.pm.import": ["Import prompts…", "Importa prompt…", "Импортировать промпты…"],
    "ix.pm.reset": ["Reload the default prompts into the 3 boxes", "Ricarica i prompt predefiniti nei 3 riquadri", "Вернуть стандартные промпты в 3 поля"],
    "ix.pm.note": ["Saved prompts stay in this browser. Export them so you don't lose them or to use them on another PC.", "I prompt salvati restano in questo browser. Esportali per non perderli o per usarli su un altro PC.", "Сохранённые промпты остаются в этом браузере. Экспортируйте их, чтобы не потерять или использовать на другом компьютере."],
    "ix.pm.saved": ["Saved prompts", "Prompt salvati", "Сохранённые промпты"],
    "ix.pm.default": ["★ Default", "★ Predefinito", "★ По умолчанию"],
    "ix.pm.defaultT": ["Use this prompt at startup", "Usa questo prompt all'avvio", "Использовать этот промпт при запуске"],
    "ix.pm.newName": ["name of the new prompt", "nome del nuovo prompt", "название нового промпта"],
    "ix.pm.saveNew": ["Save as new", "Salva come nuovo", "Сохранить как новый"],
    "ix.pm.update": ["Update", "Aggiorna", "Обновить"],
    "ix.pm.delete": ["Delete", "Elimina", "Удалить"],
    "ix.pre.p1.fedele": ["Faithful tracing of the original", "Fedele — ricalco dell'originale", "Точный — обводка оригинала"],
    "ix.pre.p1.ombre": ["Faithful with shadow zones (for shading)", "Fedele con zone d'ombra (per sfumare)", "Точный с зонами теней (для растушёвки)"],
    "ix.pre.p1.decorativo": ["Decorative for adults (swirling clouds, flowers)", "Decorativo per adulti (nuvole a spirale, fiori)", "Декоративный для взрослых (завитки облаков, цветы)"],
    "ix.pre.p1.bambini": ["Simple for children (thick lines)", "Semplice per bambini (linee spesse)", "Простой для детей (толстые линии)"],
    "ix.pre.p2.fedele": ["Segments with the dominant color", "Segmenti col colore prevalente", "Сегменты с преобладающим цветом"],
    "ix.pre.p2.tretoni": ["Segments with 3 tones (light/medium/dark)", "Segmenti con 3 toni (chiaro/medio/scuro)", "Сегменты с 3 тонами (светлый/средний/тёмный)"],
    "ix.pre.p3.piatto": ["Flat colors", "Colori piatti", "Плоские цвета"],
    "ix.pre.p3.matite": ["Colored-pencil shading", "Sfumato a matite colorate", "Растушёвка цветными карандашами"]
  });

  /* ---------- index.html: log, status and error messages ---------- */
  add({
    "ix.noKey": ["Gemini key missing", "chiave Gemini mancante", "ключ Gemini отсутствует"],
    "ix.lbl.seg": ["Segmented", "Segmentata", "Сегментация"],
    "ix.lbl.col": ["Gemini coloring", "Colorazione Gemini", "Раскраска Gemini"],
    "ix.as.sketch": ["sketch", "sketch", "набросок"],
    "ix.as.seg": ["segmented", "seg", "сегментированное"],
    "ix.err.wrongPw": ["Wrong password", "Password errata", "Неверный пароль"],
    "ix.err.noImage": ["No image returned", "Nessuna immagine restituita", "Изображение не получено"],
    "ix.err.safety": [" ({a}: {b} — probably a safety filter)", " ({a}: {b} — probabile filtro di sicurezza)", " ({a}: {b} — вероятно, фильтр безопасности)"],
    "ix.err.requestFailed": ["Request failed", "Richiesta non riuscita", "Запрос не удался"],
    "ix.err.badAnswer": ["invalid answer", "risposta non valida", "некорректный ответ"],
    "ix.err.notJson": ["answer not in JSON format", "risposta non in formato JSON", "ответ не в формате JSON"],
    "ix.err.empty": ["empty answer", "risposta vuota", "пустой ответ"],
    "ix.err.noTextModel": ["no text model available", "nessun modello di testo disponibile", "нет доступной текстовой модели"],
    "ix.err.badFile": ["invalid file", "file non valido", "некорректный файл"],
    "ix.err.step4Missing": ["the step 4 drawing was not found: press \"Rebuild from step 3\"", "disegno del passo 4 non trovato: premi \"Ricrea dal passo 3\"", "рисунок шага 4 не найден: нажмите «Пересоздать из шага 3»"],
    "ix.mot.only": ["the only one that succeeded", "unica riuscita", "единственный удавшийся"],
    "ix.mot.gemini": ["chosen by Gemini{reason}", "scelta da Gemini{reason}", "выбор Gemini{reason}"],
    "ix.mot.measure": ["the one that matches the original best", "quella che coincide meglio con l'originale", "тот, что лучше всего совпадает с оригиналом"],
    "ix.mot.fidel": ["the most faithful to the original out of {n} trials", "la più fedele all'originale tra {n} prove", "самый близкий к оригиналу из {n} проб"],
    "ix.mot.gemini3": ["chosen by Gemini among the 3 most faithful{reason}", "scelta da Gemini tra le 3 più fedeli{reason}", "выбор Gemini среди 3 самых точных{reason}"],
    "ix.st.preview": ["Preview…", "Anteprima…", "Предпросмотр…"],
    "ix.st.calc": ["Computing…", "Calcolo…", "Расчёт…"],
    "ix.st.error": ["Error", "Errore", "Ошибка"],
    "ix.st.segInfo": ["{n} pieces · {colors} colors used · minimum piece {min} px{face} · {s} s", "{n} pezzi · {colors} colori usati · pezzo minimo {min} px{face} · {s} s", "фрагментов: {n} · использовано цветов: {colors} · мин. фрагмент {min} px{face} · {s} с"],
    "ix.st.segFace": [" (face {px} px)", " (viso {px} px)", " (лицо {px} px)"],
    "ix.st.segPreview": ["{info} · preview, refining…", "{info} · anteprima, rifinisco…", "{info} · предпросмотр, уточняю…"],
    "ix.st.findingFaces": ["Gemini is looking for faces…", "Gemini cerca i visi…", "Gemini ищет лица…"],
    "ix.st.noFaces": ["Gemini found no faces: you can mark it by hand.", "Gemini non ha trovato visi: puoi segnarlo a mano.", "Gemini не нашёл лиц: можно отметить вручную."],
    "ix.st.faces": ["✓ Faces found: {n}.", "✓ Visi trovati: {n}.", "✓ Найдено лиц: {n}."],
    "ix.st.seeking": ["Looking for the best settings…", "Cerco le impostazioni migliori…", "Подбираю лучшие настройки…"],
    "ix.st.comparing3": ["Gemini is comparing the 3 best…", "Gemini confronta le 3 migliori…", "Gemini сравнивает 3 лучших…"],
    "ix.st.autoFollow": [", follow sketch {v}", ", segui sketch {v}", ", следовать наброску {v}"],
    "ix.st.auto": ["⚡ Colors {K}, detail {Kd}, smoothness {sm}{follow} — {motive} ({s} s).", "⚡ Colori {K}, dettaglio {Kd}, morbidezza {sm}{follow} — {motive} ({s} s).", "⚡ Цвета {K}, детализация {Kd}, мягкость {sm}{follow} — {motive} ({s} с)."],
    "ix.st.defaultsRestored": ["Recommended values restored.", "Valori consigliati ripristinati.", "Рекомендуемые значения восстановлены."],
    "ix.st.analyzing": ["Gemini is analysing…", "Gemini sta analizzando…", "Gemini анализирует…"],
    "ix.st.okReason": ["✓ {r}", "✓ {r}", "✓ {r}"],
    "ix.st.updated": ["settings updated", "impostazioni aggiornate", "настройки обновлены"],
    "ix.st.gNoReply": ["Gemini did not answer:", "Gemini non ha risposto:", "Gemini не ответил:"],
    "ix.st.drawingMap": ["Gemini is drawing the outline map…", "Gemini disegna la mappa dei contorni…", "Gemini рисует карту контуров…"],
    "ix.st.detected": ["✓ {n} colors detected in {R} sketch zones — go to step 4.", "✓ {n} colori rilevati in {R} zone dello sketch — vai al passo 4.", "✓ Определено цветов: {n}, зон наброска: {R} — переходите к шагу 4."],
    "ix.st.aligning": ["aligning…", "allineamento in corso…", "выравнивание…"],
    "ix.st.alreadyAligned": ["already aligned ✓", "già allineato ✓", "уже выровнено ✓"],
    "ix.st.aligned": ["corrected ✓ (match +{gu}%)", "corretto ✓ (corrispondenza +{gu}%)", "исправлено ✓ (совпадение +{gu}%)"],
    "ix.st.series": ["artwork {i} of {n}: {name}", "opera {i} di {n}: {name}", "работа {i} из {n}: {name}"],
    "ix.st.seriesDone": ["batch completed: {f} of {n} artworks", "serie completata: {f} di {n} opere", "пакетная обработка завершена: {f} из {n} работ"],
    "ix.l.autoSketch": ["Generating the sketch automatically…", "Genero lo sketch automaticamente…", "Автоматически создаю набросок…"],
    "ix.l.nextSketch": ["Now generate or upload the sketch (step 2): the segmentation will start right after.", "Ora genera o carica lo sketch (passo 2): la segmentazione partirà subito dopo.", "Теперь создайте или загрузите набросок (шаг 2): сразу после этого начнётся сегментация."],
    "ix.l.notImage": ["The file is not an image.", "Il file non è un'immagine.", "Файл не является изображением."],
    "ix.l.badFormat": ["Format not readable by the browser: use JPG or PNG.", "Formato non leggibile dal browser: usa JPG o PNG.", "Браузер не может прочитать этот формат: используйте JPG или PNG."],
    "ix.l.loadedImg": ["Loaded {name} ({w}×{h}).", "Caricata {name} ({w}×{h}).", "Загружено: {name} ({w}×{h})."],
    "ix.l.cropApplied": ["Crop applied.", "Ritaglio applicato.", "Обрезка применена."],
    "ix.l.fullRestored": ["Whole image restored.", "Immagine intera ripristinata.", "Изображение восстановлено целиком."],
    "ix.l.format": ["Format {v}.", "Formato {v}.", "Формат {v}."],
    "ix.l.fmtAuto": ["automatic", "automatico", "автоматический"],
    "ix.l.noFrame": ["No frame or border to remove was found.", "Nessuna cornice o bordo da togliere trovato.", "Рама или кайма для удаления не найдена."],
    "ix.l.frameRemoved": ["Frame removed: crop {w}×{h} px (from {x}, {y}).", "Cornice tolta: ritaglio {w}×{h} px (da {x}, {y}).", "Рама удалена: обрезка {w}×{h} px (от {x}, {y})."],
    "ix.l.sendG": ["{label}: sending to Gemini ({model}, {ratio}, {res})…", "{label}: invio a Gemini ({model}, {ratio}, {res})…", "{label}: отправка в Gemini ({model}, {ratio}, {res})…"],
    "ix.l.gReady": ["{label}: ready.", "{label}: pronto.", "{label}: готово."],
    "ix.l.gErr": ["{label} — error: {m}", "{label} — errore: {m}", "{label} — ошибка: {m}"],
    "ix.l.sketchSend": ["Sketch: sending to Gemini {par} ({model}, {ratio}, {res})…", "Sketch: invio a Gemini {par} ({model}, {ratio}, {res})…", "Набросок: отправка в Gemini {par} ({model}, {ratio}, {res})…"],
    "ix.l.parallel": ["{n} requests in parallel", "{n} richieste in parallelo", "{n} запросов параллельно"],
    "ix.l.sketchErr": ["Sketch — error: {m}", "Sketch — errore: {m}", "Набросок — ошибка: {m}"],
    "ix.l.sketchesReady": ["Sketches ready: {n}{pick}.", "Sketch pronti: {n}{pick}.", "Набросков готово: {n}{pick}."],
    "ix.l.pick": [" — click a thumbnail to choose", " — clicca una miniatura per scegliere", " — нажмите на миниатюру, чтобы выбрать"],
    "ix.l.bestSend": ["Best sketch: {n} variants in parallel ({model}, {ratio}, {res})…", "Sketch migliore: {n} varianti in parallelo ({model}, {ratio}, {res})…", "Лучший набросок: {n} вариантов параллельно ({model}, {ratio}, {res})…"],
    "ix.l.bestDone": ["Best sketch: variant {k} of {n} — {motive} ({s} s). The others stay in the thumbnails.", "Sketch migliore: variante {k} di {n} — {motive} ({s} s). Le altre restano nelle miniature.", "Лучший набросок: вариант {k} из {n} — {motive} ({s} с). Остальные остаются в миниатюрах."],
    "ix.l.segErr": ["Segmentation — error: {m}", "Segmentazione — errore: {m}", "Сегментация — ошибка: {m}"],
    "ix.l.segmented": ["Segmented: {info}.", "Segmentata: {info}.", "Сегментация: {info}."],
    "ix.l.facesCleared": ["Face zones removed.", "Zone viso tolte.", "Зоны лица удалены."],
    "ix.l.waitSeg": ["Wait for the segmentation first.", "Prima attendi la segmentazione.", "Сначала дождитесь сегментации."],
    "ix.l.dragFace": ["Drag a rectangle over the face in the step 3 box.", "Trascina un rettangolo sul viso nel riquadro del passo 3.", "Выделите прямоугольник на лице в окне шага 3."],
    "ix.l.rectSmall": ["Rectangle too small, try again.", "Rettangolo troppo piccolo, riprova.", "Прямоугольник слишком мал, попробуйте ещё раз."],
    "ix.l.faceAdded": ["Face zone added: there the minimum piece is {min}%.", "Zona viso aggiunta: lì il pezzo minimo è {min}%.", "Зона лица добавлена: там минимальный фрагмент — {min}%."],
    "ix.l.loadFirst": ["Upload the artwork first.", "Prima carica l'opera.", "Сначала загрузите картину."],
    "ix.l.facesFound": ["Faces found by Gemini: {n}. There the minimum piece is {min}%.", "Visi trovati da Gemini: {n}. Lì il pezzo minimo è {min}%.", "Лиц найдено Gemini: {n}. Там минимальный фрагмент — {min}%."],
    "ix.l.gNoReplyFid": ["Gemini did not answer, using the fidelity measure: {m}", "Gemini non ha risposto, uso la misura di fedeltà: {m}", "Gemini не ответил, использую меру точности: {m}"],
    "ix.l.autoSet": ["Automatic settings: colors {K}, detail {Kd}, smoothness {sm}{follow} — {motive} ({s} s).", "Impostazioni automatiche: colori {K}, dettaglio {Kd}, morbidezza {sm}{follow} — {motive} ({s} s).", "Автоматические настройки: цвета {K}, детализация {Kd}, мягкость {sm}{follow} — {motive} ({s} с)."],
    "ix.l.autoErr": ["Automatic settings — error: {m}", "Impostazioni automatiche — errore: {m}", "Автоматические настройки — ошибка: {m}"],
    "ix.l.loadAndWait": ["Upload the artwork and wait for the segmentation first.", "Prima carica l'opera e attendi la segmentazione.", "Сначала загрузите картину и дождитесь сегментации."],
    "ix.l.advises": ["Gemini suggests: colors {K}, detail {Kd}, smoothness {sm}, follow sketch {f}. {r}", "Gemini consiglia: colori {K}, dettaglio {Kd}, morbidezza {sm}, segui sketch {f}. {r}", "Gemini советует: цвета {K}, детализация {Kd}, мягкость {sm}, следовать наброску {f}. {r}"],
    "ix.l.adviceErr": ["Refine with Gemini — error: {m}", "Perfeziona con Gemini — errore: {m}", "Уточнение через Gemini — ошибка: {m}"],
    "ix.l.mapReady": ["Gemini outline map ready: its boundaries guide the pieces (colors always from the original).", "Mappa dei contorni di Gemini pronta: i suoi confini guidano i pezzi (colori sempre dall'originale).", "Карта контуров Gemini готова: её границы направляют фрагменты (цвета всегда из оригинала)."],
    "ix.l.mapRemoved": ["Gemini outlines removed.", "Contorni di Gemini rimossi.", "Контуры Gemini удалены."],
    "ix.l.uploadedAs": ["Uploaded {name} as {as}.", "Caricato {name} come {as}.", "Загружено {name} как {as}."],
    "ix.l.colorsErr": ["Colors — error: {m}", "Colori — errore: {m}", "Цвета — ошибка: {m}"],
    "ix.l.detected": ["Colors detected: {R} zones, {n} colors{bridges} ({s} s).", "Colori rilevati: {R} zone, {n} colori{bridges} ({s} s).", "Цвета определены: зон {R}, цветов {n}{bridges} ({s} с)."],
    "ix.l.bridges": [", {n} open lines joined", ", {n} linee aperte collegate", ", соединено разомкнутых линий: {n}"],
    "ix.l.popup": ["The browser blocked the print window: allow pop-ups.", "Il browser ha bloccato la finestra di stampa: consenti i popup.", "Браузер заблокировал окно печати: разрешите всплывающие окна."],
    "ix.l.alignFail": ["Alignment failed: {m}", "Allineamento non riuscito: {m}", "Выравнивание не удалось: {m}"],
    "ix.l.aligned": ["Automatic alignment: scale {sc}%, shift {dx}% / {dy}%.", "Allineamento automatico: scala {sc}%, spostamento {dx}% / {dy}%.", "Автоматическое выравнивание: масштаб {sc}%, сдвиг {dx}% / {dy}%."],
    "ix.l.svgMaking": ["Creating the SVG…", "Creo l'SVG…", "Создаю SVG…"],
    "ix.l.svgDone": ["SVG created ({mb} MB).", "SVG creato ({mb} MB).", "SVG создан ({mb} МБ)."],
    "ix.l.pdfMaking": ["Creating the PDF…", "Creo il PDF…", "Создаю PDF…"],
    "ix.l.pdfDone": ["PDF created: 3 A4 pages ({mb} MB).", "PDF creato: 3 pagine A4 ({mb} MB).", "PDF создан: 3 страницы A4 ({mb} МБ)."],
    "ix.l.galSaved": ["\"{name}\" saved to the gallery.", "\"{name}\" salvata in galleria.", "«{name}» сохранена в галерее."],
    "ix.l.galSaveErr": ["Saving to the gallery failed: {m}", "Salvataggio in galleria non riuscito: {m}", "Не удалось сохранить в галерею: {m}"],
    "ix.l.galOpened": ["Opened \"{name}\" from the gallery.", "Aperta \"{name}\" dalla galleria.", "«{name}» открыта из галереи."],
    "ix.l.series": ["Batch {i}/{n}: {name}", "Serie {i}/{n}: {name}", "Пакет {i}/{n}: {name}"],
    "ix.l.skipFormat": ["Format not readable, skipping.", "Formato non leggibile, salto.", "Формат не читается, пропускаю."],
    "ix.l.skipSketch": ["Sketch failed, skipping.", "Sketch non riuscito, salto.", "Набросок не удался, пропускаю."],
    "ix.l.seriesDone": ["Batch completed: {f}/{n}.", "Serie completata: {f}/{n}.", "Пакетная обработка завершена: {f}/{n}."],
    "ix.l.promptSel": ["Prompt {n}: \"{name}\"", "Prompt {n}: \"{name}\"", "Промпт {n}: «{name}»"],
    "ix.l.needName": ["Write a name for the new prompt.", "Scrivi un nome per il nuovo prompt.", "Введите название для нового промпта."],
    "ix.l.promptSaved": ["Prompt saved: \"{name}\"", "Prompt salvato: \"{name}\"", "Промпт сохранён: «{name}»"],
    "ix.l.builtinNoEdit": ["Built-in prompts cannot be edited: use \"Save as new\".", "I prompt inclusi non si modificano: usa \"Salva come nuovo\".", "Встроенные промпты нельзя изменять: используйте «Сохранить как новый»."],
    "ix.l.promptUpdated": ["Prompt updated: \"{name}\"", "Prompt aggiornato: \"{name}\"", "Промпт обновлён: «{name}»"],
    "ix.l.builtinNoDelete": ["Built-in prompts cannot be deleted.", "I prompt inclusi non si possono eliminare.", "Встроенные промпты нельзя удалять."],
    "ix.l.promptDeleted": ["Prompt deleted: \"{name}\"", "Prompt eliminato: \"{name}\"", "Промпт удалён: «{name}»"],
    "ix.l.promptDefault": ["\"{name}\" is now the default prompt.", "\"{name}\" è ora il prompt predefinito.", "«{name}» теперь промпт по умолчанию."],
    "ix.l.imported": ["Imported {n} prompts.", "Importati {n} prompt.", "Импортировано промптов: {n}."],
    "ix.l.importErr": ["Import failed: {m}", "Importazione non riuscita: {m}", "Импорт не удался: {m}"],
    "ix.l.packMaking": ["Preparing the package…", "Preparo il pacchetto…", "Готовлю пакет…"],
    "ix.l.packDone": ["Package created: {f} files, {mb} MB.", "Pacchetto creato: {f} file, {mb} MB.", "Пакет создан: файлов {f}, {mb} МБ."],
    "ix.l.sentToApp": ["\"{name}\" sent to the coloring app.", "\"{name}\" inviata all'app di colorazione.", "«{name}» отправлена в приложение-раскраску."],
    "ix.l.needTeam": ["To send to the admin, log in first with the team account (at the top).", "Per inviare all'admin entra prima con l'account del team (in alto).", "Чтобы отправить в админку, сначала войдите в аккаунт команды (вверху)."],
    "ix.l.adminPrep": ["Preparing the package for the admin…", "Preparo il pacchetto per l'admin…", "Готовлю пакет для админки…"],
    "ix.l.adminSend": ["Sending to the admin ({mb} MB)…", "Invio all'admin ({mb} MB)…", "Отправка в админку ({mb} МБ)…"],
    "ix.l.adminSent": ["\"{name}\" sent: you will find it in the Admin, under \"Arrived from the Studio\".", "\"{name}\" inviato: lo trovi nell'Admin, in \"Arrivati dallo Studio\".", "«{name}» отправлено: оно появится в админке, в разделе «Пришло из Студии»."],
    "ix.l.adminErr": ["Sending to the admin failed: {m}", "Invio all'admin non riuscito: {m}", "Не удалось отправить в админку: {m}"],
    "ix.l.zipPrep": ["Preparing the zip…", "Preparo lo zip…", "Готовлю zip…"],
    "ix.l.zipSaved": ["Zip saved ({mb} MB): it is the same one sent to the admin, it can be imported in the Admin with \"Import packages from the Studio\".", "Zip salvato ({mb} MB): è lo stesso che si invia all'admin, si può importare dall'Admin con \"Importa pacchetti dallo Studio\".", "Zip сохранён ({mb} МБ): это тот же пакет, что отправляется в админку; его можно импортировать в админке через «Импортировать пакеты из Студии»."],
    "ix.l.zipErr": ["Zip not created: {m}", "Zip non creato: {m}", "Zip не создан: {m}"],
    "ix.l.ready": ["Ready. 1) upload the artwork  2) generate or upload the sketch  3) Detect colors.", "Pronto. 1) carica l'opera  2) genera o carica lo sketch  3) Rileva colori.", "Готово. 1) загрузите картину  2) создайте или загрузите набросок  3) Определить цвета."]
  });

  /* ---------- app.html (Colora) ---------- */
  add({
    "app.pageTitle": ["Color — Coloring Art", "Colora — Arte da colorare", "Раскрашивать — Раскраски из искусства"],
    "app.h1": ["Color <span>art</span>", "Colora <span>l'arte</span>", "Раскрашивайте <span>искусство</span>"],
    "app.intro": ["Open a package created with the Lab (.zip) and color by tapping the zones. Progress is saved automatically on this device, even without internet.", "Apri un pacchetto creato con il Laboratorio (.zip) e colora toccando le zone. I progressi si salvano da soli su questo dispositivo, anche senza internet.", "Откройте пакет, созданный в Лаборатории (.zip), и раскрашивайте, касаясь зон. Прогресс сохраняется автоматически на этом устройстве, даже без интернета."],
    "app.openZip": ["＋ Open package (.zip)", "＋ Apri pacchetto (.zip)", "＋ Открыть пакет (.zip)"],
    "app.fromPcBtn": ["📥 From the PC", "📥 Dal PC", "📥 С компьютера"],
    "app.lab": ["Lab", "Laboratorio", "Лаборатория"],
    "app.back": ["Back", "Indietro", "Назад"],
    "app.undo": ["Undo", "Annulla", "Отменить"],
    "app.eye": ["Hold to see the original", "Tieni premuto per vedere l'originale", "Удерживайте, чтобы увидеть оригинал"],
    "app.hint": ["Hint", "Suggerimento", "Подсказка"],
    "app.menu": ["Menu", "Menu", "Меню"],
    "app.optReveal": ["Reveal the original (instead of the flat color)", "Rivela l'originale (al posto del colore piatto)", "Показывать оригинал (вместо плоского цвета)"],
    "app.optGuided": ["Only the right color", "Solo il colore giusto", "Только правильный цвет"],
    "app.optHighlight": ["Highlight the zones of the chosen color", "Evidenzia le zone del colore scelto", "Подсвечивать зоны выбранного цвета"],
    "app.optNumbers": ["Show the numbers", "Mostra i numeri", "Показывать номера"],
    "app.optOutlines": ["Show the piece outlines", "Mostra i contorni dei pezzi", "Показывать контуры фрагментов"],
    "app.lineColor": ["Line color", "Colore delle linee", "Цвет линий"],
    "app.cBlack": ["Black", "Nero", "Чёрный"],
    "app.cDarkGray": ["Dark gray", "Grigio scuro", "Тёмно-серый"],
    "app.cSepia": ["Sepia", "Seppia", "Сепия"],
    "app.cBlue": ["Blue", "Blu", "Синий"],
    "app.cLightGray": ["Light gray", "Grigio chiaro", "Светло-серый"],
    "app.fit": ["Fit to screen", "Adatta allo schermo", "По размеру экрана"],
    "app.savePng": ["Save image (PNG)", "Salva immagine (PNG)", "Сохранить изображение (PNG)"],
    "app.reset": ["Start over", "Ricomincia da capo", "Начать заново"],
    "app.err.notZip": ["not a valid zip", "non è uno zip valido", "это не корректный zip"],
    "app.err.compression": ["compression not supported", "compressione non supportata", "сжатие не поддерживается"],
    "app.err.missingFiles": ["the package does not contain zone.json, mappa_zone.png and sketch.png", "il pacchetto non contiene zone.json, mappa_zone.png e sketch.png", "в пакете нет zone.json, mappa_zone.png и sketch.png"],
    "app.noDrawings": ["No drawings yet. Open a .zip package created in the Lab.", "Nessun disegno ancora. Apri un pacchetto .zip creato nel Laboratorio.", "Рисунков пока нет. Откройте пакет .zip, созданный в Лаборатории."],
    "app.delete": ["Delete", "Elimina", "Удалить"],
    "app.confirmDelete": ["Delete \"{name}\" and its progress?", "Eliminare \"{name}\" e i suoi progressi?", "Удалить «{name}» и его прогресс?"],
    "app.err.http": ["error {s}", "errore {s}", "ошибка {s}"],
    "app.pcDown": ["PC unreachable.", "PC non raggiungibile.", "Компьютер недоступен."],
    "app.pcNone": ["No drawing sent from the PC. In the Lab, step 4, press \"📱 Send to phone\".", "Nessun disegno inviato dal PC. Nel Laboratorio, passo 4, premi \"📱 Invia al telefono\".", "С компьютера ничего не отправлено. В Лаборатории, шаг 4, нажмите «📱 Отправить на телефон»."],
    "app.pcSent": ["Sent from the PC", "Inviati dal PC", "Отправлено с компьютера"],
    "app.pcTap": ["— tap to open:", "— tocca per aprire:", "— коснитесь, чтобы открыть:"],
    "app.downloading": ["Downloading…", "Scarico…", "Загрузка…"],
    "app.failed": ["Failed:", "Non riuscito:", "Не удалось:"],
    "app.err.notFound": ["{n} not found", "{n} non trovato", "{n} не найден"],
    "app.err.noMap": ["zone map not found", "mappa delle zone non trovata", "карта зон не найдена"],
    "app.hereZone": ["Here is a zone of color {n}", "Ecco una zona del colore {n}", "Вот зона цвета {n}"],
    "app.preparing": ["Preparing the lines…", "Preparo le linee…", "Подготовка линий…"],
    "app.completed": ["🎉 Completed!", "🎉 Completato!", "🎉 Готово!"],
    "app.zoneIs": ["This zone is color {n}", "Questa zona è il colore {n}", "Эта зона — цвет {n}"],
    "app.colorDone": ["Color {a} finished ✓ — now {b}", "Colore {a} finito ✓ — ora il {b}", "Цвет {a} закончен ✓ — теперь {b}"],
    "app.allDone": ["🎉 All colors completed!", "🎉 Tutti i colori completati!", "🎉 Все цвета закончены!"],
    "app.noRef": ["No color reference available", "Riferimento a colori non presente", "Цветового образца нет"],
    "app.nZones": ["{n} zones", "{n} zone", "зон: {n}"],
    "app.confirmReset": ["Erase all the colors of this drawing?", "Cancellare tutti i colori di questo disegno?", "Стереть все цвета этого рисунка?"],
    "app.cantOpen": ["Unable to open the drawing:", "Impossibile aprire il disegno:", "Не удалось открыть рисунок:"]
  });

  /* ---------- puzzle.html ---------- */
  add({
    "pz.pageTitle": ["Coloring Art — color puzzle", "Arte da colorare — puzzle di colori", "Раскраски из искусства — цветной пазл"],
    "pz.backLab": ["← Lab", "← Laboratorio", "← Лаборатория"],
    "pz.aiVersion": ["Simple AI version", "Versione AI semplice", "Простая версия с ИИ"],
    "pz.colors": ["Colors (fidelity of the colored image)", "Colori (fedeltà della colorata)", "Цвета (точность цветного изображения)"],
    "pz.detail": ["Drawing detail (shapes)", "Dettaglio del disegno (forme)", "Детализация рисунка (формы)"],
    "pz.minSize": ["Minimum piece size", "Grandezza minima dei pezzi", "Минимальный размер фрагментов"],
    "pz.smooth": ["Smoothness (less noise)", "Morbidezza (meno rumore)", "Мягкость (меньше шума)"],
    "pz.precision": ["Processing precision", "Precisione di elaborazione", "Точность обработки"],
    "pz.pFast": ["Fast (800 px)", "Veloce (800 px)", "Быстро (800 px)"],
    "pz.pNormal": ["Normal (1200 px)", "Normale (1200 px)", "Обычная (1200 px)"],
    "pz.pHigh": ["High (1600 px, slower)", "Alta (1600 px, più lenta)", "Высокая (1600 px, медленнее)"],
    "pz.process": ["Process ▸", "Elabora ▸", "Обработать ▸"],
    "pz.startHint": ["Upload an artwork to begin.", "Carica un'opera per iniziare.", "Загрузите картину, чтобы начать."],
    "pz.s1": ["Original artwork", "Opera originale", "Оригинал картины"],
    "pz.s1empty": ["Drop the image here<br>or use the button below", "Trascina qui l'immagine<br>oppure usa il pulsante sotto", "Перетащите сюда изображение<br>или нажмите кнопку ниже"],
    "pz.pick": ["Choose image…", "Scegli immagine…", "Выбрать изображение…"],
    "pz.crop": ["Crop selection", "Ritaglia selezione", "Обрезать выделенное"],
    "pz.cropUndo": ["Undo crop", "Annulla ritaglio", "Отменить обрезку"],
    "pz.cropNote": ["To remove the frame: drag a rectangle over the painting with the mouse and press \"Crop selection\".", "Per togliere la cornice: trascina col mouse un rettangolo sul quadro e premi \"Ritaglia selezione\".", "Чтобы убрать раму: выделите мышью прямоугольник на картине и нажмите «Обрезать выделенное»."],
    "pz.s2": ["Colored in pieces", "Colorata a pezzi", "Раскрашено фрагментами"],
    "pz.s2empty": ["The image split into color pieces will appear here", "Qui comparirà l'immagine divisa in pezzi di colore", "Здесь появится изображение, разбитое на цветные фрагменты"],
    "pz.view": ["View", "Vista", "Вид"],
    "pz.viewFine": ["Fine colors (more faithful)", "Colori fini (più fedele)", "Тонкие цвета (точнее)"],
    "pz.viewPieces": ["Pieces with the dominant color", "Pezzi col colore prevalente", "Фрагменты с преобладающим цветом"],
    "pz.outlines": ["Show the piece outlines", "Mostra i contorni dei pezzi", "Показывать контуры фрагментов"],
    "pz.dlPng": ["Download PNG", "Scarica PNG", "Скачать PNG"],
    "pz.s3": ["To color", "Da colorare", "Для раскрашивания"],
    "pz.s3empty": ["The drawing to color will appear here", "Qui comparirà il disegno da colorare", "Здесь появится рисунок для раскрашивания"],
    "pz.numbers": ["Color numbers in the pieces", "Numeri dei colori nei pezzi", "Номера цветов во фрагментах"],
    "pz.thickness": ["Line thickness", "Spessore linee", "Толщина линий"],
    "pz.lineColor": ["Line color", "Colore linee", "Цвет линий"],
    "pz.cBlack": ["Black", "Nero", "Чёрный"],
    "pz.cDark": ["Dark gray", "Grigio scuro", "Тёмно-серый"],
    "pz.cLight": ["Light gray", "Grigio chiaro", "Светло-серый"],
    "pz.printLegend": ["Print color legend", "Stampa legenda colori", "Печать легенды цветов"],
    "pz.legend": ["Color legend", "Legenda colori", "Легенда цветов"],
    "pz.legendEmpty": ["After processing you will find the numbered colors here (1 = the most used).", "Dopo l'elaborazione qui trovi i colori numerati (1 = il più usato).", "После обработки здесь появятся пронумерованные цвета (1 = самый часто используемый)."],
    "pz.legendInfo": ["— {n} colors", "— {n} colori", "— цветов: {n}"],
    "pz.pct": ["{p}% of the image", "{p}% dell'immagine", "{p}% изображения"],
    "pz.printTitle": ["color legend ({n})", "legenda colori ({n})", "легенда цветов ({n})"],
    "pz.notImage": ["The file is not an image.", "Il file non è un'immagine.", "Файл не является изображением."],
    "pz.badFormat": ["The browser cannot read this format: try JPG or PNG.", "Il browser non riesce a leggere questo formato: prova JPG o PNG.", "Браузер не может прочитать этот формат: попробуйте JPG или PNG."],
    "pz.loaded": ["Loaded {name} ({w}×{h}). If there is a frame, crop it out; then press Process.", "Caricata {name} ({w}×{h}). Se c'è la cornice, ritagliala; poi premi Elabora.", "Загружено: {name} ({w}×{h}). Если есть рама, обрежьте её, затем нажмите «Обработать»."],
    "pz.working": ["Processing…", "Elaborazione…", "Обработка…"],
    "pz.error": ["Error: {m}", "Errore: {m}", "Ошибка: {m}"],
    "pz.done": ["Ready: {n} pieces to color, {colors} colors in the drawing, {fine} colors in the colored image — {s} s.", "Pronto: {n} pezzi da colorare, {colors} colori nel disegno, {fine} colori nella colorata — {s} s.", "Готово: фрагментов для раскрашивания {n}, цветов в рисунке {colors}, цветов в цветном изображении {fine} — {s} с."],
    "pz.popup": ["The browser blocked the print window: allow pop-ups for this site.", "Il browser ha bloccato la finestra di stampa: consenti i popup per questo sito.", "Браузер заблокировал окно печати: разрешите всплывающие окна для этого сайта."]
  });

  /* ---------- ai.html ---------- */
  add({
    "ai.pageTitle": ["Coloring Art", "Arte da colorare", "Раскраски из искусства"],
    "ai.backLab": ["← Lab", "← Laboratorio", "← Лаборатория"],
    "ai.model": ["Gemini model", "Modello Gemini", "Модель Gemini"],
    "ai.m1": ["Nano Banana 2.1 (recommended)", "Nano Banana 2.1 (consigliato)", "Nano Banana 2.1 (рекомендуется)"],
    "ai.m2": ["Nano Banana 2 (3.1 Flash Image)", "Nano Banana 2 (3.1 Flash Image)", "Nano Banana 2 (3.1 Flash Image)"],
    "ai.m3": ["Nano Banana Pro (max quality, costs more)", "Nano Banana Pro (qualità max, costa di più)", "Nano Banana Pro (макс. качество, дороже)"],
    "ai.m4": ["Nano Banana 2 Lite (cheap)", "Nano Banana 2 Lite (economico)", "Nano Banana 2 Lite (дёшево)"],
    "ai.m5": ["Nano Banana (old)", "Nano Banana (vecchio)", "Nano Banana (старая)"],
    "ai.style": ["Colored style", "Stile colorata", "Стиль цветного изображения"],
    "ai.sFaithful": ["Faithful to the original", "Fedele all'originale", "Точное к оригиналу"],
    "ai.sRich": ["Enriched (more colors and decorations)", "Arricchita (più colori e decorazioni)", "Обогащённое (больше цветов и украшений)"],
    "ai.format": ["Format", "Formato", "Формат"],
    "ai.fAuto": ["Same as the original", "Come l'originale", "Как у оригинала"],
    "ai.f34": ["Portrait 3:4", "Verticale 3:4", "Вертикальный 3:4"],
    "ai.f23": ["Portrait 2:3", "Verticale 2:3", "Вертикальный 2:3"],
    "ai.f43": ["Landscape 4:3", "Orizzontale 4:3", "Горизонтальный 4:3"],
    "ai.f32": ["Landscape 3:2", "Orizzontale 3:2", "Горизонтальный 3:2"],
    "ai.f11": ["Square", "Quadrato", "Квадрат"],
    "ai.res": ["Resolution", "Risoluzione", "Разрешение"],
    "ai.r1": ["1K (cheap)", "1K (economica)", "1K (дёшево)"],
    "ai.r2": ["2K (good for A4 print)", "2K (buona per stampa A4)", "2K (хорошо для печати A4)"],
    "ai.r4": ["4K (expensive)", "4K (costosa)", "4K (дорого)"],
    "ai.all": ["Generate all ▸", "Genera tutto ▸", "Создать всё ▸"],
    "ai.prompts": ["Prompts (editable — in English the models perform more consistently)", "Prompt (modificabili — in inglese i modelli rendono in modo più costante)", "Промпты (можно редактировать — на английском модели работают стабильнее)"],
    "ai.p1": ["1 · Artwork → colored illustration", "1 · Opera → illustrazione colorata", "1 · Картина → цветная иллюстрация"],
    "ai.p2": ["2 · Illustration → coloring page", "2 · Illustrazione → pagina da colorare", "2 · Иллюстрация → страница-раскраска"],
    "ai.p3": ["3 · Original → coloring page (direct, follows the chosen style)", "3 · Originale → pagina da colorare (diretto, segue lo stile scelto)", "3 · Оригинал → страница-раскраска (напрямую, по выбранному стилю)"],
    "ai.resetPrompts": ["Restore default prompts", "Ripristina prompt predefiniti", "Восстановить стандартные промпты"],
    "ai.s1": ["Original artwork", "Opera originale", "Оригинал картины"],
    "ai.s1empty": ["Drop the image here<br>or use the button below", "Trascina qui l'immagine<br>oppure usa il pulsante sotto", "Перетащите сюда изображение<br>или нажмите кнопку ниже"],
    "ai.pick": ["Choose image…", "Scegli immagine…", "Выбрать изображение…"],
    "ai.s2": ["Colored illustration", "Illustrazione colorata", "Цветная иллюстрация"],
    "ai.s2empty": ["The colored version will appear here", "Qui comparirà la versione colorata", "Здесь появится цветная версия"],
    "ai.s2working": ["Gemini is painting… (20–60 s)", "Gemini sta dipingendo… (20–60 s)", "Gemini рисует… (20–60 с)"],
    "ai.genColor": ["Generate colored", "Genera colorata", "Создать цветную"],
    "ai.dlPng": ["Download PNG", "Scarica PNG", "Скачать PNG"],
    "ai.s3": ["To color", "Da colorare", "Для раскрашивания"],
    "ai.s3empty": ["The drawing to color will appear here", "Qui comparirà il disegno da colorare", "Здесь появится рисунок для раскрашивания"],
    "ai.s3working": ["Tracing the lines…", "Sto tracciando le linee…", "Прорисовываю линии…"],
    "ai.direct": ["Sketch directly from the original", "Sketch diretto dall'originale", "Набросок прямо с оригинала"],
    "ai.directT": ["A single AI call: from the original artwork to the drawing", "Una sola chiamata AI: dall'opera originale al disegno", "Один вызов ИИ: от оригинала картины к рисунку"],
    "ai.fromColor": ["Sketch from the colored one", "Sketch dalla colorata", "Набросок с цветной версии"],
    "ai.noAi": ["Sketch without AI", "Sketch senza AI", "Набросок без ИИ"],
    "ai.noAiT": ["Free, instant, no AI", "Gratis, istantaneo, senza AI", "Бесплатно, мгновенно, без ИИ"],
    "ai.detail": ["Detail", "Dettaglio", "Детали"],
    "ai.clean": ["Cleaning", "Pulizia", "Очистка"],
    "ai.thickness": ["Thickness", "Spessore", "Толщина"],
    "ai.noKey": ["Gemini key missing on the server", "chiave Gemini mancante sul server", "на сервере нет ключа Gemini"],
    "ai.err.wrongPw": ["Wrong password", "Password errata", "Неверный пароль"],
    "ai.err.noImage": ["No image returned", "Nessuna immagine restituita", "Изображение не получено"],
    "ai.err.safety": [" ({a}: {b} — probably a safety filter)", " ({a}: {b} — probabile filtro di sicurezza)", " ({a}: {b} — вероятно, фильтр безопасности)"],
    "ai.err.answer": [" — answer: {t}", " — risposta: {t}", " — ответ: {t}"],
    "ai.err.requestFailed": ["Request failed", "Richiesta non riuscita", "Запрос не удался"],
    "ai.l.genColor": ["Generating the colored illustration ({model}, {ratio}, {res})…", "Genero l'illustrazione colorata ({model}, {ratio}, {res})…", "Создаю цветную иллюстрацию ({model}, {ratio}, {res})…"],
    "ai.l.colorReady": ["Colored illustration ready.", "Illustrazione colorata pronta.", "Цветная иллюстрация готова."],
    "ai.l.error": ["Error: {m}", "Errore: {m}", "Ошибка: {m}"],
    "ai.l.genDirect": ["Generating the coloring page directly from the original ({style}, {ratio})…", "Genero la pagina da colorare direttamente dall'originale ({style}, {ratio})…", "Создаю страницу-раскраску прямо с оригинала ({style}, {ratio})…"],
    "ai.l.pageReady": ["Coloring page ready.", "Pagina da colorare pronta.", "Страница-раскраска готова."],
    "ai.l.genAi": ["Generating the coloring page with AI…", "Genero la pagina da colorare con AI…", "Создаю страницу-раскраску с помощью ИИ…"],
    "ai.l.localReady": ["Sketch without AI ready (adjust the sliders and press again to refine it).", "Sketch senza AI pronto (regola i cursori e ripremi per affinarlo).", "Набросок без ИИ готов (настройте ползунки и нажмите снова, чтобы уточнить)."],
    "ai.l.popup": ["The browser blocked the print window: allow pop-ups.", "Il browser ha bloccato la finestra di stampa: consenti i popup.", "Браузер заблокировал окно печати: разрешите всплывающие окна."],
    "ai.l.notImage": ["The file is not an image.", "Il file non è un'immagine.", "Файл не является изображением."],
    "ai.l.loaded": ["Loaded: {name} ({w}×{h}, closest format {ratio})", "Caricata: {name} ({w}×{h}, formato più vicino {ratio})", "Загружено: {name} ({w}×{h}, ближайший формат {ratio})"],
    "ai.l.badFormat": ["The browser cannot read this format. Try JPG or PNG.", "Il browser non riesce a leggere questo formato. Prova JPG o PNG.", "Браузер не может прочитать этот формат. Попробуйте JPG или PNG."],
    "ai.l.ready": ["Ready. Enter the password, press Check and upload an artwork.", "Pronto. Inserisci la password, premi Verifica e carica un'opera.", "Готово. Введите пароль, нажмите «Проверить» и загрузите картину."]
  });

  /* ---------- core ---------- */
  var lang = "en";
  var hooks = [];
  var regs = [];
  var floating = null;           // the fixed top-right switcher (null inside iframes)

  function detect() {
    return "en"; // Admin and Studio are English only (Figma design, 02/12/2026)
    try { var s = localStorage.getItem("cg_lang"); if (LANGS.indexOf(s) >= 0) return s; } catch (e) {}
    var list = [];
    try { list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""]; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      var p = String(list[i] || "").toLowerCase().slice(0, 2);
      if (LANGS.indexOf(p) >= 0) return p;
    }
    return "en";
  }

  // worker progress messages (the workers send Italian text): map them to dictionary keys
  var WEXACT = {
    "Lettura delle linee…": "w.readLines", "Chiusura delle linee aperte…": "w.closeGaps", "Ricerca delle zone chiuse…": "w.findZones",
    "Analisi di luci e ombre…": "w.lights", "Riduzione della tavolozza…": "w.reduce", "Riempimento sotto le linee…": "w.fill",
    "Posizione dei numeri…": "w.numbers", "Conversione colori…": "w.convert", "Ammorbidimento leggero…": "w.soften",
    "Semplificazione delle forme…": "w.simplify", "Pulizia dei bordi…": "w.cleanEdges", "Allineo i pezzi alle linee dello sketch…": "w.snap",
    "Unisco i pezzi vicini dello stesso colore…": "w.merge", "Ammorbidisco i bordi dei pezzi…": "w.softEdges", "Fatto": "w.done"
  };
  var WRE = [
    [/^Allineamento: livello (\d+)\/2…$/, "w.align", ["n"]],
    [/^Colore prevalente di (\d+) zone…$/, "w.dominant", ["n"]],
    [/^(Tavolozza fine|Forme): iterazione (\d+)\/8…$/, "w.iter", ["name", "n"]],
    [/^Pezzi troppo piccoli: unione \((\d+)\)…$/, "w.small", ["n"]],
    [/^Provo le impostazioni: (\d+)\/(\d+)…$/, "w.try", ["n", "tot"]]
  ];
  function tw(msg) {
    msg = String(msg == null ? "" : msg);
    if (WEXACT[msg]) return t(WEXACT[msg]);
    for (var i = 0; i < WRE.length; i++) {
      var m = WRE[i][0].exec(msg);
      if (!m) continue;
      var p = {};
      for (var j = 0; j < WRE[i][2].length; j++) p[WRE[i][2][j]] = m[j + 1];
      if (p.name) p.name = t(p.name === "Forme" ? "w.shapes" : "w.finePal");
      return t(WRE[i][1], p);
    }
    return msg;
  }

  function fmt(s, p) {
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      if (!p || !(k in p)) return m;
      var v = p[k];
      if (v && typeof v === "object" && v.k) v = t(v.k, v.p);
      return v == null ? "" : String(v);
    });
  }
  function t(key, p) {
    if (key === "=") return p && p.m != null ? String(p.m) : "";
    if (key === "=w") return tw(p && p.m);
    if (key === "=k") return fmt("{info}", p);
    if (key === "=n") { var n = Number(p && p.v); try { return n.toLocaleString(LOCALES[lang]); } catch (e) { return String(n); } }
    var e = D[key];
    if (!e) return key;
    var s = e[LANGS.indexOf(lang)];
    if (s == null || s === "") s = e[0];
    return p ? fmt(s, p) : s;
  }
  function K(k, p) { return { k: k, p: p }; }
  function N(v) { return { k: "=n", p: { v: v } }; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  // dynamic elements: the text is a function of the language, re-rendered on every change
  function render(r) { var v = r.fn(); if (r.html) r.el.innerHTML = v; else r.el.textContent = v; }
  function unreg(el) {
    if (!el.__i18n) return;
    var i = regs.indexOf(el.__i18n);
    if (i >= 0) regs.splice(i, 1);
    el.__i18n = null;
  }
  function reg(el, fn, html) {
    if (!el) return;
    unreg(el);
    var r = { el: el, fn: fn, html: !!html };
    el.__i18n = r; regs.push(r); render(r);
  }
  function set(el, key, params) {
    if (!el) return;
    el.removeAttribute("data-i18n"); el.removeAttribute("data-i18n-html");
    if (key == null) { unreg(el); el.textContent = ""; return; }
    if (typeof key === "object") { params = key.p; key = key.k; }
    reg(el, function () { return t(key, params); });
  }
  function setSpan(el, cls, key, params) {
    if (!el) return;
    el.removeAttribute("data-i18n"); el.removeAttribute("data-i18n-html");
    reg(el, function () { return '<span class="' + cls + '">' + esc(t(key, params)) + "</span>"; }, true);
  }

  function each(root, sel, fn) {
    if (root.matches && root.matches(sel)) fn(root);
    var l = root.querySelectorAll(sel);
    for (var i = 0; i < l.length; i++) fn(l[i]);
  }
  function apply(root) {
    root = root || document;
    each(root, "[data-i18n]", function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    each(root, "[data-i18n-html]", function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    each(root, "[data-i18n-placeholder]", function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder"))); });
    each(root, "[data-i18n-title]", function (el) { el.setAttribute("title", t(el.getAttribute("data-i18n-title"))); });
    each(root, "[data-i18n-aria]", function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    var keep = [];
    for (var i = 0; i < regs.length; i++) {
      var r = regs[i];
      if (r.el.isConnected === false) { r.el.__i18n = null; continue; }
      keep.push(r); render(r);
    }
    regs = keep;
  }

  /* ---------- language switcher (inline SVG flags) ---------- */
  var FLAGS = {
    en: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6.5"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.6"/>',
    it: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/>',
    ru: '<rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="13.33" fill="#0039A6"/><rect y="13.33" width="30" height="6.67" fill="#D52B1E"/>'
  };
  var CSS = ".cg-lang{position:absolute;top:8px;right:10px;z-index:2147483000;display:flex;gap:5px;align-items:center;margin:0;padding:0}" +
    ".cg-lang.cg-inline{position:static;z-index:auto}" +
    ".cg-lang .cg-flag{box-sizing:border-box;display:block;width:26px;height:18px;min-width:0;margin:0;padding:0;border:1px solid rgba(0,0,0,.4);border-radius:3px;background:#fff;cursor:pointer;overflow:hidden;opacity:.4;line-height:0;transition:opacity .15s}" +
    ".cg-lang .cg-flag:hover{opacity:.8}" +
    ".cg-lang .cg-flag.cg-on{opacity:1;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #b4462f}" +
    ".cg-lang .cg-flag:focus-visible{outline:2px solid #2f5d62;outline-offset:2px}" +
    ".cg-lang .cg-flag svg{display:block;width:100%;height:100%}" +
    "body.cg-has-lang header{padding-right:124px!important}" +
    "@media(max-width:520px){.cg-lang:not(.cg-inline){top:5px;right:6px}body.cg-has-lang header{padding-right:112px!important}}";

  function syncSwitchers() {
    var b = document.querySelectorAll(".cg-lang .cg-flag");
    for (var i = 0; i < b.length; i++) {
      var on = b[i].getAttribute("data-lang") === lang;
      b[i].classList.toggle("cg-on", on);
      b[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }
  function buildSwitcher(inline) {
    var box = document.createElement("div");
    box.className = "cg-lang" + (inline ? " cg-inline" : "");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Language");
    LANGS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "cg-flag"; b.setAttribute("data-lang", l);
      b.title = NAMES[l]; b.setAttribute("aria-label", NAMES[l]);
      b.innerHTML = '<svg viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + FLAGS[l] + "</svg>";
      b.addEventListener("click", function () { setLang(l); });
      box.appendChild(b);
    });
    return box;
  }
  function inFrame() { try { return window.self !== window.top; } catch (e) { return true; } }
  function mountSwitchers() {
    return; // no language switcher: English only
    if (inFrame() || !document.body) return;     // embedded pages follow the parent page ("storage" event)
    if (!document.getElementById("cg-lang-css")) {
      var st = document.createElement("style"); st.id = "cg-lang-css"; st.textContent = CSS; document.head.appendChild(st);
    }
    if (!floating) {
      floating = buildSwitcher(false); floating.id = "cgLang";
      document.body.insertBefore(floating, document.body.firstChild);
      if (document.querySelector("header")) document.body.classList.add("cg-has-lang");
    }
    var slots = document.querySelectorAll("[data-i18n-lang-slot]");
    for (var i = 0; i < slots.length; i++) if (!slots[i].firstChild) slots[i].appendChild(buildSwitcher(true));
    syncSwitchers();
  }
  function show(on) {
    if (!floating) return;
    floating.style.display = on === false ? "none" : "";
    document.body.classList.toggle("cg-has-lang", on !== false && !!document.querySelector("header"));
  }

  function setLang(l, fromStorage) {
    if (LANGS.indexOf(l) < 0) return;
    var changed = l !== lang;
    lang = l; I18N.lang = l; I18N.locale = LOCALES[l];
    if (!fromStorage) { try { localStorage.setItem("cg_lang", l); } catch (e) {} }
    document.documentElement.lang = l;
    syncSwitchers();
    if (!changed && fromStorage) return;
    apply();
    for (var i = 0; i < hooks.length; i++) { try { hooks[i](l); } catch (e) { if (window.console) console.error(e); } }
    try { window.dispatchEvent(new CustomEvent("i18n", { detail: { lang: l } })); } catch (e) {}
  }
  function onChange(fn) { if (typeof fn === "function") hooks.push(fn); }

  var I18N = { lang: lang, locale: LOCALES[lang], langs: LANGS, names: NAMES, t: t, K: K, N: N, tw: tw, setLang: setLang, apply: apply, onChange: onChange, reg: reg, set: set, setSpan: setSpan, show: show, add: add };
  window.I18N = I18N;
  window.t = t;

  lang = detect(); I18N.lang = lang; I18N.locale = LOCALES[lang];
  document.documentElement.lang = lang;
  window.addEventListener("storage", function (e) {
    if (e.key === "cg_lang" || e.key === null) setLang(detect(), true);
  });
  apply();
  mountSwitchers();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { apply(); mountSwitchers(); });
  }
})();
