import type { Lang } from './translations'

type MethodId = 'nn' | 'cw' | 'ls' | 'ga'

export interface RoutesTexts {
  eyebrow: string
  title: string
  sub: string
  controlsTitle: string
  stops: string
  capacity: string
  newDay: string
  plan: string
  planning: string
  /** {n} */
  drawn: string
  assumptions: string
  resultsTitle: string
  colMethod: string
  colKm: string
  colRoutes: string
  colTime: string
  colFuel: string
  colCo2: string
  colCost: string
  colSaved: string
  best: string
  method: Record<MethodId, { name: string; desc: string }>
  mapTitle: string
  showOnMap: string
  mapNote: string
  depot: string
  /** {n} {kg} */
  stopInfo: string
  routeLabel: string
  unnamed: string
  researchLink: string
  empty: string
}

const en: RoutesTexts = {
  eyebrow: 'Tool 06',
  title: 'Collection route planner',
  sub: 'The recycling points of Chișinău, real road distances, four ways to plan the truck. Draw a random collection day and see how many kilometres each method saves.',
  controlsTitle: 'Plan a day',
  stops: 'Containers to collect',
  capacity: 'Truck capacity (kg of plastic)',
  newDay: 'New random day',
  plan: 'Plan the routes',
  planning: 'Planning…',
  drawn: 'Day {n}',
  assumptions: 'The plastic at each container (20–120 kg), the truck, the depot (city centre) and the fuel use (70 L per 100 km) are assumptions, not measurements. Distances are real driving distances from OpenStreetMap roads.',
  resultsTitle: 'The four methods on the same day',
  colMethod: 'Method',
  colKm: 'Distance',
  colRoutes: 'Trips',
  colTime: 'Driving time',
  colFuel: 'Fuel',
  colCo2: 'CO₂',
  colCost: 'Cost',
  colSaved: 'vs greedy',
  best: 'shortest',
  method: {
    nn: { name: 'Greedy nearest-neighbour', desc: 'Always drive to the closest container that still fits.' },
    cw: { name: 'Clarke–Wright savings', desc: 'Join containers whose trips to the depot overlap most.' },
    ls: { name: '2-opt local search', desc: 'Start greedy, then uncross and move containers while it helps.' },
    ga: { name: 'Genetic algorithm', desc: 'Evolve orders of containers; keep the shortest.' },
  },
  mapTitle: 'The routes on the map',
  showOnMap: 'Show on the map',
  mapNote: 'Lines join the stops in driving order; they are not the road geometry. The distances in the table are real road distances.',
  depot: 'Depot',
  stopInfo: 'Stop {n} · {kg} kg of plastic',
  routeLabel: 'Trip',
  unnamed: 'Recycling point',
  researchLink: 'How well do these methods really work? See the benchmark',
  empty: 'Press “Plan the routes” to start.',
}

const ro: RoutesTexts = {
  eyebrow: 'Unealta 06',
  title: 'Planificator de rute de colectare',
  sub: 'Punctele de reciclare din Chișinău, distanțe reale pe drum, patru metode de a planifica camionul. Trage o zi de colectare la întâmplare și vezi câți kilometri economisește fiecare metodă.',
  controlsTitle: 'Planifică o zi',
  stops: 'Containere de colectat',
  capacity: 'Capacitatea camionului (kg de plastic)',
  newDay: 'O nouă zi la întâmplare',
  plan: 'Planifică rutele',
  planning: 'Se planifică…',
  drawn: 'Ziua {n}',
  assumptions: 'Plasticul din fiecare container (20–120 kg), camionul, depoul (centrul orașului) și consumul (70 L la 100 km) sunt presupuneri, nu măsurători. Distanțele sunt distanțe reale pe drumurile din OpenStreetMap.',
  resultsTitle: 'Cele patru metode, în aceeași zi',
  colMethod: 'Metoda',
  colKm: 'Distanță',
  colRoutes: 'Curse',
  colTime: 'Timp la volan',
  colFuel: 'Combustibil',
  colCo2: 'CO₂',
  colCost: 'Cost',
  colSaved: 'față de greedy',
  best: 'cea mai scurtă',
  method: {
    nn: { name: 'Cel mai apropiat vecin (greedy)', desc: 'Mergi mereu la cel mai apropiat container care mai încape.' },
    cw: { name: 'Economii Clarke–Wright', desc: 'Unește containerele ale căror drumuri spre depou se suprapun cel mai mult.' },
    ls: { name: 'Căutare locală 2-opt', desc: 'Pornește greedy, apoi descâlcește și mută containere cât timp ajută.' },
    ga: { name: 'Algoritm genetic', desc: 'Face să evolueze ordini de containere; păstrează cea mai scurtă.' },
  },
  mapTitle: 'Rutele pe hartă',
  showOnMap: 'Arată pe hartă',
  mapNote: 'Liniile unesc opririle în ordinea parcursă; nu sunt geometria drumurilor. Distanțele din tabel sunt distanțe reale pe drum.',
  depot: 'Depou',
  stopInfo: 'Oprirea {n} · {kg} kg de plastic',
  routeLabel: 'Cursa',
  unnamed: 'Punct de reciclare',
  researchLink: 'Cât de bine funcționează cu adevărat aceste metode? Vezi testul',
  empty: 'Apasă „Planifică rutele” ca să începi.',
}

const ru: RoutesTexts = {
  eyebrow: 'Инструмент 06',
  title: 'Планировщик маршрутов сбора',
  sub: 'Пункты приёма вторсырья Кишинёва, реальные расстояния по дорогам, четыре способа спланировать грузовик. Выберите случайный день сбора и посмотрите, сколько километров экономит каждый метод.',
  controlsTitle: 'Спланировать день',
  stops: 'Контейнеров для вывоза',
  capacity: 'Грузоподъёмность (кг пластика)',
  newDay: 'Новый случайный день',
  plan: 'Построить маршруты',
  planning: 'Считаем…',
  drawn: 'День {n}',
  assumptions: 'Количество пластика в каждом контейнере (20–120 кг), грузовик, гараж (центр города) и расход топлива (70 л на 100 км) — допущения, а не измерения. Расстояния — реальные расстояния по дорогам OpenStreetMap.',
  resultsTitle: 'Четыре метода в один и тот же день',
  colMethod: 'Метод',
  colKm: 'Расстояние',
  colRoutes: 'Рейсов',
  colTime: 'Время в пути',
  colFuel: 'Топливо',
  colCo2: 'CO₂',
  colCost: 'Стоимость',
  colSaved: 'к жадному',
  best: 'кратчайший',
  method: {
    nn: { name: 'Жадный ближайший сосед', desc: 'Всегда едем к ближайшему контейнеру, который ещё помещается.' },
    cw: { name: 'Экономии Кларка–Райта', desc: 'Объединяем контейнеры, поездки к гаражу которых больше всего совпадают.' },
    ls: { name: 'Локальный поиск 2-opt', desc: 'Начинаем с жадного, затем распутываем и переставляем, пока это помогает.' },
    ga: { name: 'Генетический алгоритм', desc: 'Выращиваем порядки контейнеров, оставляем кратчайший.' },
  },
  mapTitle: 'Маршруты на карте',
  showOnMap: 'Показать на карте',
  mapNote: 'Линии соединяют остановки в порядке объезда; это не геометрия дорог. Расстояния в таблице — реальные расстояния по дорогам.',
  depot: 'Гараж',
  stopInfo: 'Остановка {n} · {kg} кг пластика',
  routeLabel: 'Рейс',
  unnamed: 'Пункт приёма',
  researchLink: 'Насколько хорошо эти методы работают на самом деле? Смотрите тест',
  empty: 'Нажмите «Построить маршруты», чтобы начать.',
}

export const routesTexts: Record<Lang, RoutesTexts> = { en, ro, ru }
