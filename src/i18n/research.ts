import type { Lang } from './translations'

type HypothesisId = 'H1' | 'H2' | 'H3'

export interface ResearchTexts {
  eyebrow: string
  title: string
  sub: string
  banner: string

  hypEyebrow: string
  hypTitle: string
  /** {date} */
  hypIntro: string
  hyp: Record<HypothesisId, { title: string; text: string }>
  target: string
  observed: string
  interval: string
  /** {n} */
  sizesWon: string
  verdict: { supported: string; partial: string; notSupported: string }
  hypNote: string

  benchEyebrow: string
  benchTitle: string
  /** {instances} {sizes} */
  benchNote: string
  colMethod: string
  colKm: string
  colRoutes: string
  colTime: string
  colFuel: string
  colCo2: string
  colMs: string
  bySizeTitle: string
  colSize: string
  /** {n} */
  sizeLabel: string
  referenceNote: string

  findingsTitle: string
  /** {a} {b} {c} {d} {e} {f} {g} {s} are filled from benchmark.json */
  findings: [string, string, string, string]

  sensTitle: string
  sensNote: string
  colAssumption: string
  colLs: string
  colGa: string
  colCw: string
  variations: Record<string, string>

  econEyebrow: string
  econTitle: string
  econIntro: string
  districtTitle: string
  fSize: string
  fRounds: string
  fDiesel: string
  fMethod: string
  perRound: string
  perYear: string
  rowKm: string
  rowFuel: string
  rowCo2: string
  rowMoney: string
  /** {mdl} {eur} {km} {co2} */
  districtSummary: string
  timeNote: string
  sensorTitle: string
  fSensor: string
  /** {eur} */
  sensorSaving: string
  /** {years} */
  sensorPayback: string
  sensorNever: string
  sensorNote: string
  schoolTitle: string
  fStudents: string
  fAdoption: string
  /** {kg} {eur} {adopters} */
  schoolSummary: string
  /** {oneoff} {disposal} */
  schoolMore: string
  schoolNote: string

  limitsTitle: string
  limits: string[]
  repoNote: string
}

const en: ResearchTexts = {
  eyebrow: 'Research',
  title: 'Which route is shortest?',
  sub: 'A pre-registered test of four ways to plan the collection of plastic in Chișinău, on 120 simulated days and real road distances.',
  banner: 'The containers, the roads and the distances are real (OpenStreetMap). The plastic in each container, the truck, the depot and the fuel use are assumptions: nobody has published how full the containers of Chișinău are.',

  hypEyebrow: 'Pre-registered hypotheses',
  hypTitle: 'Three claims, written before the run',
  hypIntro: 'The hypotheses, the targets and the decision rule were written on {date}, before any route was computed. The supervisor has not reviewed them yet; any change will be a dated amendment before a new run.',
  hyp: {
    H1: { title: '2-opt local search vs greedy', text: 'Local search (greedy start, then uncrossing and moving points) shortens the total distance by at least 10%.' },
    H2: { title: 'Genetic algorithm vs greedy', text: 'The genetic algorithm shortens the total distance by at least 15% compared with the greedy nearest-neighbour rule.' },
    H3: { title: 'Genetic algorithm vs local search', text: 'The genetic algorithm shortens the distance by at least 2% compared with local search.' },
  },
  target: 'Target',
  observed: 'Observed',
  interval: '95% interval',
  sizesWon: 'Better in {n} of 3 sizes',
  verdict: { supported: 'Supported', partial: 'Partially supported', notSupported: 'Not supported' },
  hypNote: '“Supported” means the estimate reaches the target and its 95% interval stays above zero. The rule was fixed in advance and would have said “partially supported” or “not supported” just as plainly.',

  benchEyebrow: 'Benchmark',
  benchTitle: 'Four methods, the same 120 days',
  benchNote: '{instances} random collection days (40 each of 50, 100 and 150 containers) on the real container sites of Chișinău. Every method solves exactly the same days. Averages over the three sizes.',
  colMethod: 'Method',
  colKm: 'Distance per day',
  colRoutes: 'Trips',
  colTime: 'Driving time',
  colFuel: 'Fuel',
  colCo2: 'CO₂',
  colMs: 'Computing time',
  bySizeTitle: 'By size of the problem (kilometres per day)',
  colSize: 'Containers',
  sizeLabel: '{n} containers',
  referenceNote: 'Clarke–Wright is a classical reference method (1964); it is not part of the hypotheses.',

  findingsTitle: 'What the numbers say',
  findings: [
    'All three claims reached their targets: local search shortens the routes by {a}% against the greedy rule, the genetic algorithm by {b}%, and the genetic algorithm beats local search by a further {c}%.',
    'But the genetic algorithm is not the winner. The classical Clarke–Wright savings method, from 1964, is {d}% shorter than greedy, its routes are {e}% shorter than the genetic algorithm’s, and it needs about {s} milliseconds instead of about a second.',
    'The saving depends on where the depot is. With the depot at the edge of the city instead of the centre, the genetic algorithm saves {f}% instead of {b}%.',
    'Everything rests on assumed plastic amounts and an assumed truck. The study changes only the order of the visits; it says nothing about containers that need not be visited at all.',
  ],

  sensTitle: 'How much depends on the assumptions?',
  sensNote: 'One assumption is changed at a time (40 days each). Saving of each method against greedy.',
  colAssumption: 'Changed assumption',
  colLs: '2-opt',
  colGa: 'Genetic',
  colCw: 'Clarke–Wright',
  variations: {
    cap500: 'Truck capacity 500 kg',
    cap1200: 'Truck capacity 1,200 kg',
    light: 'Light containers (10–60 kg)',
    heavy: 'Heavy containers (40–200 kg)',
    recycling: 'Recycling points only (50 containers)',
    edge: 'Depot at the edge of the city',
  },

  econEyebrow: 'Money and CO₂',
  econTitle: 'What shorter routes are worth',
  econIntro: 'Turn the measured kilometres into fuel, CO₂ and money for a collection district, and compare with putting a sensor in every container. Prices and the truck are assumptions; change them.',
  districtTitle: 'A collection district',
  fSize: 'Containers in the district',
  fRounds: 'Collection rounds per week',
  fDiesel: 'Diesel price (MDL per litre, assumption)',
  fMethod: 'Plan with',
  perRound: 'Per round',
  perYear: 'Per year',
  rowKm: 'Distance',
  rowFuel: 'Fuel',
  rowCo2: 'CO₂',
  rowMoney: 'Fuel and crew time',
  districtSummary: 'Against the greedy rule this saves about {km} km, {co2} t of CO₂ and {mdl} MDL (about €{eur}) a year.',
  timeNote: 'Driving time is estimated from the distance with the average speed of each method’s routes in the benchmark. Crew time costs 120 MDL an hour (assumption). The figures scale only to the three tested sizes.',
  sensorTitle: 'Compared with a sensor in every container',
  fSensor: 'Price of a sensor per container, € (placeholder, not a quote)',
  sensorSaving: 'The route plan saves about €{eur} per container per year, with no hardware.',
  sensorPayback: 'At this sensor price, the route saving alone would pay for a sensor in {years} years.',
  sensorNever: 'This plan saves nothing, so a sensor never pays back from route order alone.',
  sensorNote: 'Commercial platforms also skip containers that are not full, which this study does not measure; their real prices could not be found. Ask for a quote with hardware, connectivity and software before comparing.',
  schoolTitle: 'A school that uses the swaps',
  fStudents: 'Students',
  fAdoption: 'Share who adopt the starter swaps (bottle, bag, cup)',
  schoolSummary: '{adopters} students keep about {kg} kg of plastic out of the bin every year and spend about €{eur} less on disposable items.',
  schoolMore: 'The reusable bottles, bags and cups cost them about €{oneoff} once. If the school pays €40 per tonne for waste (an assumption), it saves about €{disposal} a year.',
  schoolNote: 'The swap prices and weights are the app’s own indicative figures (the Swap it tool). The adoption share and the disposal price are assumptions.',

  limitsTitle: 'What this study cannot show',
  limits: [
    'How full real containers are, what a real truck carries, where the real depot is. All of these are assumptions.',
    'The savings of sensor-based platforms, which also skip containers that are not full yet.',
    'Anything about other cities, or about traffic at different hours (the road times are free-flow estimates).',
  ],
  repoNote: 'Code, data, the pre-registration, the results and the lab logbook are in the repository: research/ and docs/moldsef/.',
}

const ro: ResearchTexts = {
  eyebrow: 'Cercetare',
  title: 'Care este ruta cea mai scurtă?',
  sub: 'Un test preînregistrat al patru metode de a planifica colectarea plasticului în Chișinău, pe 120 de zile simulate și distanțe reale pe drum.',
  banner: 'Containerele, drumurile și distanțele sunt reale (OpenStreetMap). Plasticul din fiecare container, camionul, depoul și consumul sunt presupuneri: nimeni nu a publicat cât de pline sunt containerele din Chișinău.',

  hypEyebrow: 'Ipoteze preînregistrate',
  hypTitle: 'Trei afirmații, scrise înainte de rulare',
  hypIntro: 'Ipotezele, pragurile și regula de decizie au fost scrise pe {date}, înainte de a calcula vreo rută. Coordonatorul nu le-a revizuit încă; orice schimbare va fi un amendament datat, înainte de o nouă rulare.',
  hyp: {
    H1: { title: 'Căutare locală 2-opt față de greedy', text: 'Căutarea locală (pornește greedy, apoi descâlcește și mută puncte) scurtează distanța totală cu cel puțin 10%.' },
    H2: { title: 'Algoritm genetic față de greedy', text: 'Algoritmul genetic scurtează distanța totală cu cel puțin 15% față de regula greedy a celui mai apropiat vecin.' },
    H3: { title: 'Algoritm genetic față de căutarea locală', text: 'Algoritmul genetic scurtează distanța cu cel puțin 2% față de căutarea locală.' },
  },
  target: 'Prag',
  observed: 'Observat',
  interval: 'Interval 95%',
  sizesWon: 'Mai bun la {n} din 3 dimensiuni',
  verdict: { supported: 'Confirmată', partial: 'Parțial confirmată', notSupported: 'Neconfirmată' },
  hypNote: '„Confirmată” înseamnă că estimarea atinge pragul și intervalul de 95% rămâne peste zero. Regula a fost fixată dinainte și ar fi spus la fel de clar „parțial confirmată” sau „neconfirmată”.',

  benchEyebrow: 'Comparație',
  benchTitle: 'Patru metode, aceleași 120 de zile',
  benchNote: '{instances} zile de colectare aleatorii (câte 40 cu 50, 100 și 150 de containere) pe containerele reale din Chișinău. Fiecare metodă rezolvă exact aceleași zile. Medii pe cele trei dimensiuni.',
  colMethod: 'Metoda',
  colKm: 'Distanță pe zi',
  colRoutes: 'Curse',
  colTime: 'Timp la volan',
  colFuel: 'Combustibil',
  colCo2: 'CO₂',
  colMs: 'Timp de calcul',
  bySizeTitle: 'După mărimea problemei (kilometri pe zi)',
  colSize: 'Containere',
  sizeLabel: '{n} containere',
  referenceNote: 'Clarke–Wright este o metodă clasică de referință (1964); nu face parte din ipoteze.',

  findingsTitle: 'Ce spun cifrele',
  findings: [
    'Toate cele trei afirmații au atins pragul: căutarea locală scurtează rutele cu {a}% față de regula greedy, algoritmul genetic cu {b}%, iar algoritmul genetic bate căutarea locală cu încă {c}%.',
    'Dar algoritmul genetic nu este câștigătorul. Metoda clasică a economiilor Clarke–Wright, din 1964, este cu {d}% mai scurtă decât greedy, rutele ei sunt cu {e}% mai scurte decât ale algoritmului genetic, și are nevoie de circa {s} milisecunde în loc de aproape o secundă.',
    'Economia depinde de locul depoului. Cu depoul la marginea orașului în loc de centru, algoritmul genetic economisește {f}% în loc de {b}%.',
    'Totul se sprijină pe cantități de plastic presupuse și pe un camion presupus. Studiul schimbă doar ordinea vizitelor; nu spune nimic despre containerele care nu trebuie vizitate deloc.',
  ],

  sensTitle: 'Cât depinde de presupuneri?',
  sensNote: 'Se schimbă o presupunere pe rând (câte 40 de zile). Economia fiecărei metode față de greedy.',
  colAssumption: 'Presupunere schimbată',
  colLs: '2-opt',
  colGa: 'Genetic',
  colCw: 'Clarke–Wright',
  variations: {
    cap500: 'Capacitatea camionului 500 kg',
    cap1200: 'Capacitatea camionului 1.200 kg',
    light: 'Containere ușoare (10–60 kg)',
    heavy: 'Containere grele (40–200 kg)',
    recycling: 'Doar puncte de reciclare (50 de containere)',
    edge: 'Depoul la marginea orașului',
  },

  econEyebrow: 'Bani și CO₂',
  econTitle: 'Cât valorează rutele mai scurte',
  econIntro: 'Transformă kilometrii măsurați în combustibil, CO₂ și bani pentru un district de colectare și compară cu un senzor în fiecare container. Prețurile și camionul sunt presupuneri; schimbă-le.',
  districtTitle: 'Un district de colectare',
  fSize: 'Containere în district',
  fRounds: 'Runde de colectare pe săptămână',
  fDiesel: 'Prețul motorinei (MDL pe litru, presupunere)',
  fMethod: 'Planifică cu',
  perRound: 'Pe rundă',
  perYear: 'Pe an',
  rowKm: 'Distanță',
  rowFuel: 'Combustibil',
  rowCo2: 'CO₂',
  rowMoney: 'Combustibil și timp de echipă',
  districtSummary: 'Față de regula greedy, asta economisește circa {km} km, {co2} t de CO₂ și {mdl} MDL (circa {eur} €) pe an.',
  timeNote: 'Timpul la volan e estimat din distanță, cu viteza medie a rutelor fiecărei metode din test. Timpul echipei costă 120 MDL pe oră (presupunere). Cifrele se aplică doar celor trei dimensiuni testate.',
  sensorTitle: 'Față de un senzor în fiecare container',
  fSensor: 'Prețul unui senzor pe container, € (valoare provizorie, nu ofertă)',
  sensorSaving: 'Planul de rute economisește circa {eur} € pe container pe an, fără hardware.',
  sensorPayback: 'La acest preț de senzor, doar economia din rute ar plăti un senzor în {years} ani.',
  sensorNever: 'Acest plan nu economisește nimic, deci un senzor nu se amortizează niciodată doar din ordinea rutelor.',
  sensorNote: 'Platformele comerciale sar și peste containerele care nu sunt pline, lucru pe care acest studiu nu îl măsoară; prețurile lor reale nu au putut fi găsite. Cere o ofertă cu hardware, conectivitate și software înainte de comparație.',
  schoolTitle: 'O școală care folosește schimburile',
  fStudents: 'Elevi',
  fAdoption: 'Ponderea celor care adoptă schimburile de start (sticlă, pungă, pahar)',
  schoolSummary: '{adopters} de elevi țin circa {kg} kg de plastic departe de coș în fiecare an și cheltuiesc cu circa {eur} € mai puțin pe obiecte de unică folosință.',
  schoolMore: 'Sticlele, sacoșele și paharele reutilizabile îi costă circa {oneoff} € o singură dată. Dacă școala plătește 40 € pe tonă de deșeuri (presupunere), economisește circa {disposal} € pe an.',
  schoolNote: 'Prețurile și greutățile schimburilor sunt cifrele orientative ale aplicației (unealta „Schimbă-l cu”). Ponderea celor care adoptă și prețul de eliminare sunt presupuneri.',

  limitsTitle: 'Ce nu poate arăta acest studiu',
  limits: [
    'Cât de pline sunt containerele reale, ce transportă un camion real, unde e depoul real. Toate sunt presupuneri.',
    'Economiile platformelor cu senzori, care sar și peste containerele încă nepline.',
    'Nimic despre alte orașe sau despre traficul la ore diferite (timpii pe drum sunt estimări fără trafic).',
  ],
  repoNote: 'Codul, datele, preînregistrarea, rezultatele și caietul de laborator sunt în repository: research/ și docs/moldsef/.',
}

const ru: ResearchTexts = {
  eyebrow: 'Исследование',
  title: 'Какой маршрут короче?',
  sub: 'Предварительно зарегистрированная проверка четырёх способов спланировать сбор пластика в Кишинёве: 120 смоделированных дней и реальные расстояния по дорогам.',
  banner: 'Контейнеры, дороги и расстояния реальные (OpenStreetMap). Количество пластика в каждом контейнере, грузовик, гараж и расход топлива — допущения: никто не публиковал, насколько заполнены контейнеры Кишинёва.',

  hypEyebrow: 'Предварительно зарегистрированные гипотезы',
  hypTitle: 'Три утверждения, записанные до запуска',
  hypIntro: 'Гипотезы, пороги и правило решения записаны {date}, до расчёта каких-либо маршрутов. Руководитель их ещё не проверял; любое изменение будет датированной поправкой до нового запуска.',
  hyp: {
    H1: { title: 'Локальный поиск 2-opt против жадного', text: 'Локальный поиск (жадный старт, затем распутывание и перестановка точек) сокращает общий путь не менее чем на 10%.' },
    H2: { title: 'Генетический алгоритм против жадного', text: 'Генетический алгоритм сокращает общий путь не менее чем на 15% по сравнению с жадным правилом ближайшего соседа.' },
    H3: { title: 'Генетический алгоритм против локального поиска', text: 'Генетический алгоритм сокращает путь не менее чем на 2% по сравнению с локальным поиском.' },
  },
  target: 'Порог',
  observed: 'Результат',
  interval: 'Интервал 95%',
  sizesWon: 'Лучше в {n} из 3 размеров',
  verdict: { supported: 'Подтверждена', partial: 'Подтверждена частично', notSupported: 'Не подтверждена' },
  hypNote: '«Подтверждена» значит, что оценка достигает порога, а интервал 95% остаётся выше нуля. Правило задано заранее и так же ясно сказало бы «частично» или «не подтверждена».',

  benchEyebrow: 'Сравнение',
  benchTitle: 'Четыре метода, одни и те же 120 дней',
  benchNote: '{instances} случайных дней сбора (по 40 с 50, 100 и 150 контейнерами) на реальных площадках Кишинёва. Каждый метод решает одни и те же дни. Средние по трём размерам.',
  colMethod: 'Метод',
  colKm: 'Путь за день',
  colRoutes: 'Рейсов',
  colTime: 'Время в пути',
  colFuel: 'Топливо',
  colCo2: 'CO₂',
  colMs: 'Время расчёта',
  bySizeTitle: 'По размеру задачи (километры за день)',
  colSize: 'Контейнеров',
  sizeLabel: '{n} контейнеров',
  referenceNote: 'Кларк–Райт — классический эталонный метод (1964); он не входит в гипотезы.',

  findingsTitle: 'Что говорят цифры',
  findings: [
    'Все три утверждения достигли порогов: локальный поиск сокращает маршруты на {a}% по сравнению с жадным правилом, генетический алгоритм — на {b}%, а генетический алгоритм ещё на {c}% лучше локального поиска.',
    'Но победитель — не генетический алгоритм. Классический метод экономий Кларка–Райта 1964 года на {d}% короче жадного, его маршруты на {e}% короче маршрутов генетического алгоритма, а считает он около {s} миллисекунд вместо почти секунды.',
    'Экономия зависит от места гаража. С гаражом на краю города вместо центра генетический алгоритм экономит {f}% вместо {b}%.',
    'Всё опирается на допущения о количестве пластика и о грузовике. Исследование меняет только порядок объезда и ничего не говорит о контейнерах, которые вообще не нужно объезжать.',
  ],

  sensTitle: 'Насколько всё зависит от допущений?',
  sensNote: 'Меняется по одному допущению (по 40 дней). Экономия каждого метода по сравнению с жадным.',
  colAssumption: 'Изменённое допущение',
  colLs: '2-opt',
  colGa: 'Генетический',
  colCw: 'Кларк–Райт',
  variations: {
    cap500: 'Грузоподъёмность 500 кг',
    cap1200: 'Грузоподъёмность 1 200 кг',
    light: 'Лёгкие контейнеры (10–60 кг)',
    heavy: 'Тяжёлые контейнеры (40–200 кг)',
    recycling: 'Только пункты приёма (50 контейнеров)',
    edge: 'Гараж на краю города',
  },

  econEyebrow: 'Деньги и CO₂',
  econTitle: 'Сколько стоят более короткие маршруты',
  econIntro: 'Переведите измеренные километры в топливо, CO₂ и деньги для района сбора и сравните с датчиком в каждом контейнере. Цены и грузовик — допущения; меняйте их.',
  districtTitle: 'Район сбора',
  fSize: 'Контейнеров в районе',
  fRounds: 'Рейсов сбора в неделю',
  fDiesel: 'Цена дизеля (MDL за литр, допущение)',
  fMethod: 'Планировать методом',
  perRound: 'За рейс',
  perYear: 'За год',
  rowKm: 'Путь',
  rowFuel: 'Топливо',
  rowCo2: 'CO₂',
  rowMoney: 'Топливо и время бригады',
  districtSummary: 'По сравнению с жадным правилом это экономит около {km} км, {co2} т CO₂ и {mdl} MDL (около {eur} €) в год.',
  timeNote: 'Время в пути оценено по расстоянию со средней скоростью маршрутов каждого метода в тесте. Час работы бригады — 120 MDL (допущение). Цифры относятся только к трём проверенным размерам.',
  sensorTitle: 'По сравнению с датчиком в каждом контейнере',
  fSensor: 'Цена датчика на контейнер, € (условная, не предложение)',
  sensorSaving: 'План маршрутов экономит около {eur} € на контейнер в год без оборудования.',
  sensorPayback: 'При такой цене датчика одна только экономия на маршрутах окупила бы его за {years} лет.',
  sensorNever: 'Этот план ничего не экономит, поэтому датчик никогда не окупится только за счёт порядка объезда.',
  sensorNote: 'Коммерческие платформы ещё и пропускают контейнеры, которые не полны, — это исследование не измеряет; их реальные цены найти не удалось. Запросите предложение с оборудованием, связью и ПО, прежде чем сравнивать.',
  schoolTitle: 'Школа, которая использует замены',
  fStudents: 'Учеников',
  fAdoption: 'Доля тех, кто принимает стартовые замены (бутылка, пакет, стакан)',
  schoolSummary: '{adopters} учеников оставляют около {kg} кг пластика вне мусорного ведра каждый год и тратят примерно на {eur} € меньше на одноразовые вещи.',
  schoolMore: 'Многоразовые бутылки, сумки и стаканы стоят им около {oneoff} € один раз. Если школа платит 40 € за тонну отходов (допущение), она экономит около {disposal} € в год.',
  schoolNote: 'Цены и вес замен — ориентировочные цифры самого приложения (инструмент «Замени»). Доля принявших и цена утилизации — допущения.',

  limitsTitle: 'Чего это исследование показать не может',
  limits: [
    'Насколько заполнены реальные контейнеры, что везёт настоящий грузовик, где настоящий гараж. Всё это допущения.',
    'Экономию платформ с датчиками, которые ещё и пропускают неполные контейнеры.',
    'Ничего о других городах и о движении в разные часы (время в пути — оценка без пробок).',
  ],
  repoNote: 'Код, данные, предварительная регистрация, результаты и лабораторный журнал находятся в репозитории: research/ и docs/moldsef/.',
}

export const researchTexts: Record<Lang, ResearchTexts> = { en, ro, ru }
