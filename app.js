// Trip UI: two-level list on the left, map on the right.
// Data arrives only after payload.enc is decrypted (window.__TRIP__).
const LANG_KEY = 'trip-lang';
const LANG = (() => {
  try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru'; } catch { return 'ru'; }
})();
document.documentElement.lang = LANG;

const UI = {
  ru: {
    eyebrow: 'Личный маршрут',
    defaultTitle: 'Личный маршрут',
    updated: d => `Обновлено ${d}`,
    loadError: 'Не удалось прочитать данные маршрута.',
    noJourney: 'В данных нет структуры городов и маршрутов.',
    mapLoadError: 'Не удалось загрузить библиотеку карты.',
    modeFlight: 'Самолёт', modeTrain: 'Поезд', modeBus: 'Автобус', modeSight: 'Событие', modeHotel: 'Отель',
    alternates: 'Запасные варианты',
    distance: 'Расстояние',
    openIway: 'iWay — открыть', openIwayOrder: 'iWay — открыть заказ',
    needToOrder: 'Необходимо заказать', needToOrderLower: 'необходимо заказать',
    noHotel: 'без отеля',
    arrival: 'Прилёт', departure: 'Выезд', smallFlight: 'самолёт', smallTrain: 'поезд',
    hotel: 'Отель', hotelLower: 'отель', event: 'Событие',
    fromHotel: 'От отеля', from: 'От',
    attractions: 'Достопримечательности', timeFromHotel: 'время от отеля',
    order: 'Заказать', transfer: 'Трансфер', transferLower: 'трансфер',
    lounge: 'Бизнес-зал', noLounge: 'Без зала', loungeLower: 'Бизнес-зал',
    loungeAvailable: 'Есть бизнес-зал', noSuitableLounge: 'Нет подходящего зала',
    metroPasses: 'Метро и проездные', metroPassesLower: 'метро и проездные',
    booked: 'Заказан',
    iwayOrderTerms: 'iWay — открыть заказ / условия',
    price: 'цена', access: 'Доступ', officialSite: 'Официальный сайт',
    payment: 'Оплата', fare: 'Стоимость', whatToDo: 'Что делать',
    routeKicker: 'переезд',
    arrivalLower: 'прибытие', departureLower: 'выезд', attractionLower: 'достопримечательность',
    start: 'Начало', end: 'Конец', finish: 'Финиш',
    howToGetFrom: title => `Как добраться от ${title}`,
    howToGetFromHotel: 'Как добраться от отеля',
    routeLabel: 'Маршрут', code: 'Код',
    allRoute: 'Весь маршрут',
    hideMap: 'Скрыть карту', showMap: 'Показать карту',
    legendPoint: 'точка', legendHotel: 'отель', legendSight: 'событие',
    legendFlight: 'самолёт', legendTrain: 'поезд', legendBus: 'автобус',
    sidebarAria: 'Даты и события', listAria: 'Города и маршруты поездки', mapAria: 'Карта',
    archive: 'Архив', archiveHint: 'Долгое нажатие — вернуть',
    longPressHint: 'Долгое нажатие на раздел — в архив / вернуть',
    foodMode: 'Еда', foodGroup: 'Обед и ужин', foodOptions: '2 варианта', legendFood: 'еда'
  },
  en: {
    eyebrow: 'Personal itinerary',
    defaultTitle: 'Personal itinerary',
    updated: d => `Updated ${d}`,
    loadError: 'Could not read the trip data.',
    noJourney: 'No city or route structure in the data.',
    mapLoadError: 'Could not load the map library.',
    modeFlight: 'Flight', modeTrain: 'Train', modeBus: 'Bus', modeSight: 'Event', modeHotel: 'Hotel',
    alternates: 'Backup options',
    distance: 'Distance',
    openIway: 'iWay — open', openIwayOrder: 'iWay — open order',
    needToOrder: 'Needs to be ordered', needToOrderLower: 'needs to be ordered',
    noHotel: 'no hotel',
    arrival: 'Arrival', departure: 'Departure', smallFlight: 'flight', smallTrain: 'train',
    hotel: 'Hotel', hotelLower: 'hotel', event: 'Event',
    fromHotel: 'From hotel', from: 'From',
    attractions: 'Attractions', timeFromHotel: 'time from hotel',
    order: 'Order', transfer: 'Transfer', transferLower: 'transfer',
    lounge: 'Lounge', noLounge: 'No lounge', loungeLower: 'Lounge',
    loungeAvailable: 'Lounge available', noSuitableLounge: 'No suitable lounge',
    metroPasses: 'Metro & transit passes', metroPassesLower: 'metro & transit passes',
    booked: 'Booked',
    iwayOrderTerms: 'iWay — open order / terms',
    price: 'price', access: 'Access', officialSite: 'Official website',
    payment: 'Payment', fare: 'Fare', whatToDo: 'What to do',
    routeKicker: 'travel',
    arrivalLower: 'arrival', departureLower: 'departure', attractionLower: 'attraction',
    start: 'Start', end: 'End', finish: 'Finish',
    howToGetFrom: title => `How to get there from ${title}`,
    howToGetFromHotel: 'How to get there from the hotel',
    routeLabel: 'Route', code: 'Code',
    allRoute: 'Whole route',
    hideMap: 'Hide map', showMap: 'Show map',
    legendPoint: 'point', legendHotel: 'hotel', legendSight: 'event',
    legendFlight: 'flight', legendTrain: 'train', legendBus: 'bus',
    sidebarAria: 'Dates and events', listAria: 'Trip cities and routes', mapAria: 'Map',
    archive: 'Archive', archiveHint: 'Long press to restore',
    longPressHint: 'Long press a section to archive / restore',
    foodMode: 'Food', foodGroup: 'Food & dining', foodOptions: '2 options', legendFood: 'food'
  }
};
const T = UI[LANG];

function localizeData(base, en) {
  if (!en) return base;
  const out = typeof structuredClone === 'function' ? structuredClone(base) : JSON.parse(JSON.stringify(base));
  if (en.meta) Object.assign(out.meta || (out.meta = {}), en.meta);
  const itemEn = en.items || {};
  for (const item of out.items || []) {
    const tr = itemEn[item.id];
    if (!tr) continue;
    const { linkLabels, mapText, ...fields } = tr;
    Object.assign(item, fields);
    if (Array.isArray(linkLabels) && Array.isArray(item.links)) {
      item.links = item.links.map((link, i) => ({ ...link, label: linkLabels[i] ?? link.label }));
    }
    if (mapText && item.map) Object.assign(item.map, mapText);
  }
  const cityEn = en.cities || {};
  for (const city of out.journey?.cities || []) {
    const tr = cityEn[city.id];
    if (!tr) continue;
    for (const key of ['name', 'note', 'dates', 'stayNote']) {
      if (key in tr) city[key] = tr[key];
    }
    if (tr.arrival && city.arrival) Object.assign(city.arrival, tr.arrival);
    if (tr.departure && city.departure) Object.assign(city.departure, tr.departure);
    if (tr.departureRoute && city.departure?.route) {
      const r = tr.departureRoute;
      for (const key of ['fromTitle', 'distance', 'needsBooking', 'bookingNote']) {
        if (key in r) city.departure.route[key] = r[key];
      }
      if (r.options) city.departure.route.options = r.options;
    }
    if (tr.hotel?.route && city.hotel?.route) {
      const r = tr.hotel.route;
      for (const key of ['fromTitle', 'distance', 'booked', 'bookingNote', 'needsBooking']) {
        if (key in r) city.hotel.route[key] = r[key];
      }
      if (r.options) city.hotel.route.options = r.options;
    }
    if (tr.attractions) {
      for (const attraction of city.attractions || []) {
        const at = tr.attractions[attraction.itemId];
        if (at?.fromHotel && attraction.fromHotel) Object.assign(attraction.fromHotel, at.fromHotel);
      }
    }
  }
  if (en.transfers) {
    for (const tr of out.transfers || []) {
      const o = en.transfers[tr.id];
      if (o) Object.assign(tr, o);
    }
  }
  if (en.transit) {
    if (en.transit.note && out.transit) out.transit.note = en.transit.note;
    for (const row of out.transit?.items || []) {
      const o = en.transit.items?.[row.cityId];
      if (o) Object.assign(row, o);
    }
  }
  if (en.lounges) {
    if (en.lounges.note && out.lounges) out.lounges.note = en.lounges.note;
    for (const row of out.lounges?.items || []) {
      const o = en.lounges.items?.[row.id];
      if (o) Object.assign(row, o);
    }
  }
  return out;
}

const loading = document.getElementById('loading');
const rawData = window.__TRIP__;
const data = localizeData(rawData, LANG === 'en' ? rawData?.en : null);

if (!data || !Array.isArray(data.items)) {
  if (loading) loading.textContent = T.loadError;
  throw new Error('Trip payload is missing');
}

if (loading) loading.remove();

if (!data.journey || !Array.isArray(data.journey.cities) || !Array.isArray(data.journey.flow)) {
  document.getElementById('journey-list').innerHTML = `<p class="empty-filter">${T.noJourney}</p>`;
  throw new Error('Journey structure is missing');
}

const MODES = {
  flight: { key: 'flight', label: T.modeFlight, color: '#2563eb', badge: 'badge-flight' },
  train: { key: 'train', label: T.modeTrain, color: '#047857', badge: 'badge-train' },
  bus: { key: 'bus', label: T.modeBus, color: '#c2410c', badge: 'badge-bus' },
  sight: { key: 'sight', label: T.modeSight, color: '#7c3aed', badge: 'badge-sight' },
  food: { key: 'food', label: T.foodMode, color: '#b45309', badge: 'badge-food' },
  hotel: { key: 'hotel', label: T.modeHotel, color: '#be185d', badge: 'badge-hotel' }
};

const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const els = {
  title: document.getElementById('trip-title'),
  subtitle: document.getElementById('trip-subtitle'),
  updated: document.getElementById('trip-updated'),
  list: document.getElementById('journey-list'),
  scroll: document.getElementById('timeline-scroll'),
  card: document.getElementById('map-card'),
  cardKicker: document.getElementById('map-card-kicker'),
  cardTitle: document.getElementById('map-card-title'),
  cardTime: document.getElementById('map-card-time'),
  cardDesc: document.getElementById('map-card-desc'),
  cardBaggage: document.getElementById('map-card-baggage'),
  cardLinks: document.getElementById('map-card-links'),
  cardRoute: document.getElementById('map-card-route'),
  cardTravel: document.getElementById('map-card-travel'),
  reset: document.getElementById('map-reset')
};

if (data.meta) {
  els.title.textContent = data.meta.title || T.defaultTitle;
  els.subtitle.textContent = data.meta.subtitle || '';
  els.updated.textContent = data.meta.updated ? T.updated(data.meta.updated) : '';
  if (data.meta.title) document.title = data.meta.title;
}

const escapeHtml = value => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const eyebrow = document.querySelector('.eyebrow');
if (eyebrow) eyebrow.textContent = T.eyebrow;
const mapReset = document.getElementById('map-reset');
if (mapReset) mapReset.textContent = T.allRoute;
const longPressHint = document.getElementById('longpress-hint');
if (longPressHint) longPressHint.textContent = T.longPressHint;
const sidebar = document.querySelector('.sidebar');
if (sidebar) sidebar.setAttribute('aria-label', T.sidebarAria);
if (els.list) els.list.setAttribute('aria-label', T.listAria);
const mapPane = document.querySelector('.map-pane');
if (mapPane) mapPane.setAttribute('aria-label', T.mapAria);

const MAP_STATE_KEY = 'trip-map-collapsed';
const appShell = document.querySelector('.app-shell');
const mapSwitch = document.getElementById('map-switch');
let mapCollapsed = (() => {
  try { return localStorage.getItem(MAP_STATE_KEY) === '1'; } catch { return false; }
})();
const syncMapSwitch = () => {
  if (appShell) appShell.classList.toggle('map-collapsed', mapCollapsed);
  if (mapSwitch) {
    mapSwitch.textContent = mapCollapsed ? T.showMap : T.hideMap;
    mapSwitch.setAttribute('aria-expanded', mapCollapsed ? 'false' : 'true');
  }
};
syncMapSwitch();
const mapLegend = document.querySelector('.map-legend');
if (mapLegend) {
  mapLegend.innerHTML = [
    ['legend-dot', 'legendPoint'],
    ['legend-dot hotel', 'legendHotel'],
    ['legend-dot sight', 'legendSight'],
    ['legend-dot food', 'legendFood'],
    ['legend-line flight', 'legendFlight'],
    ['legend-line train', 'legendTrain'],
    ['legend-line bus', 'legendBus']
  ].map(([cls, key]) => `<span><i class="${cls}"></i>${escapeHtml(T[key])}</span>`).join('');
}

const plural = (n, one, few, many) => {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return `${n} ${one}`;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
};
const places = n => LANG === 'en' ? `${n} ${n === 1 ? 'place' : 'places'}` : plural(n, 'место', 'места', 'мест');
const optionsLabel = n => LANG === 'en' ? `${n} ${n === 1 ? 'option' : 'options'}` : plural(n, 'вариант', 'варианта', 'вариантов');

const itemById = new Map(data.items.map(item => [item.id, item]));
const cityById = new Map(data.journey.cities.map(city => [city.id, city]));
const transferById = new Map((data.transfers || []).map(tr => [tr.id, tr]));
const loungeById = new Map((data.lounges?.items || []).map(row => [row.id, row]));
const transitByCity = new Map((data.transit?.items || []).map(row => [row.cityId, row]));

const modeOf = item => {
  if (!item) return 'sight';
  if (item.kind === 'food' || item.mode === 'food') return 'food';
  if (item.kind === 'hotel') return 'hotel';
  if (item.kind === 'transfer') return MODES[item.mode] ? item.mode : 'flight';
  return 'sight';
};
const modeInfo = item => MODES[modeOf(item)] || MODES.sight;
const transferModeInfo = transferId => {
  const item = itemById.get(transferId);
  return modeInfo(item);
};
const transferBaggage = transferId => itemById.get(transferId)?.baggage || '';

const linksHtml = links => {
  if (!Array.isArray(links) || !links.length) return '';
  return links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`).join('');
};

const optionsHtml = (title, options, distance, state = {}) => {
  const hasOptions = Array.isArray(options) && options.length > 0;
  const booked = state.booked || '';
  const needs = !!state.needsBooking;
  const note = state.bookingNote || '';
  const url = state.bookingUrl || '';
  if (!hasOptions && !booked && !needs) return '';
  const rows = hasOptions ? `
      <div class="travel-head">${escapeHtml((booked || needs) ? T.alternates : title)}</div>
      ${distance ? `<div class="route-distance">${escapeHtml(T.distance)}: ${escapeHtml(distance)}</div>` : ''}
      <ul>
        ${options.map(row => `
          <li>
            <span class="opt-line">
              <span class="travel-way">${escapeHtml(row.mode)}</span>
              ${row.time ? `<span class="opt-time">${escapeHtml(row.time)}</span>` : ''}
            </span>
            ${row.detail ? `<span class="travel-detail">${escapeHtml(row.detail)}</span>` : ''}
          </li>`).join('')}
      </ul>` : '';
  return `
    <div class="route-options">
      ${booked ? `<div class="route-booked">
        <strong>✓ ${escapeHtml(booked)}</strong>
        ${note ? `<span>${escapeHtml(note)}</span>` : ''}
        ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(T.openIway)}</a>` : ''}
      </div>` : ''}
      ${needs ? `<div class="route-booking-needed">
        <strong>⚠ ${escapeHtml(T.needToOrder)}</strong>
        ${note ? `<span>${escapeHtml(note)}</span>` : ''}
        ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(T.openIwayOrder)}</a>` : ''}
      </div>` : ''}
      ${rows}
    </div>`;
};

// ── Двухуровневый список ───────────────────────────────────

const nodeByKey = new Map();
const cityUi = new Map();
const CITY_STATE_KEY = 'trip-collapsed-cities';
const cityIds = data.journey.cities.map(city => city.id);
const readCollapsedCities = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(CITY_STATE_KEY) || 'null');
    return Array.isArray(raw) ? new Set(raw.filter(id => cityIds.includes(id))) : null;
  } catch {
    return null;
  }
};
let collapsedCities = readCollapsedCities();
const hasSavedCityState = !!collapsedCities;
if (!collapsedCities) collapsedCities = new Set(cityIds);
const saveCollapsedCities = () => {
  try { localStorage.setItem(CITY_STATE_KEY, JSON.stringify([...collapsedCities])); } catch {}
};
let selectedKey = null;

function stopButton({ key, kind, title, badge, badgeClass, when, fromLine, meta }) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `stop stop-${kind}`;
  button.dataset.key = key;
  button.innerHTML = `
    <span class="stop-side" aria-hidden="true"><span class="stop-dot"></span></span>
    <span class="stop-body">
      <span class="stop-head">
        <span class="badge ${badgeClass}">${escapeHtml(badge)}</span>
        <span class="stop-title">${escapeHtml(title)}</span>
      </span>
      ${when ? `<span class="stop-when">${escapeHtml(when)}</span>` : ''}
      ${fromLine ? `<span class="stop-from">${escapeHtml(fromLine)}</span>` : ''}
      ${meta ? `<span class="stop-meta">${escapeHtml(meta)}</span>` : ''}
    </span>`;
  return button;
}

function buildCity(city) {
  const wrap = document.createElement('section');
  wrap.className = 'j-city';
  wrap.dataset.cityId = city.id;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'city-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  const summaryBits = [];
  if (!city.hotel) {
    summaryBits.push(city.stayNote || T.noHotel);
  } else if (city.attractions.length) {
    summaryBits.push(places(city.attractions.length));
  }
  toggle.innerHTML = `
    <span class="city-caret" aria-hidden="true">▸</span>
    <span class="city-heading">
      <span class="city-name-row">
        <span class="city-name">${escapeHtml(city.name)}</span>
        ${city.note ? `<span class="city-note">${escapeHtml(city.note)}</span>` : ''}
      </span>
      <span class="city-sub">${escapeHtml(city.dates || '')}${summaryBits.length ? ` · ${escapeHtml(summaryBits.join(' · '))}` : ''}</span>
    </span>`;

  const body = document.createElement('div');
  body.className = 'city-body';
  body.hidden = true;

  if (city.arrival) {
    const m = transferModeInfo(city.arrival.transferId);
    const key = `${city.id}:arrival`;
    const btn = stopButton({
      key,
      kind: 'arrival',
      title: city.arrival.title,
      badge: `${T.arrival}${m.key === 'flight' ? ` · ${T.smallFlight}` : m.key === 'train' ? ` · ${T.smallTrain}` : ''}`,
      badgeClass: m.badge,
      when: city.arrival.time || '',
      meta: city.arrival.code || ''
    });
    btn.addEventListener('click', () => selectStop(city.id, 'arrival', null, true));
    body.append(btn);
  }

  if (city.hotel) {
    const item = itemById.get(city.hotel.itemId);
    const route = city.hotel.route;
    const fromLine = route
      ? (route.booked
        ? `${route.booked} · ${route.distance}`
        : (route.needsBooking
          ? `⚠ ${T.needToOrder} · ${route.distance}`
          : `${T.from} ${route.fromTitle}: ${route.distance} · ${optionsLabel(route.options.length)}`))
      : '';
    const btn = stopButton({
      key: `${city.id}:hotel`,
      kind: 'hotel',
      title: item.title,
      badge: T.hotel,
      badgeClass: 'badge-hotel',
      when: item.time || '',
      fromLine
    });
    btn.addEventListener('click', () => selectStop(city.id, 'hotel', null, true));
    body.append(btn);
  }

  const transitRow = transitByCity.get(city.id);
  if (transitRow) {
    const key = `${city.id}:transit`;
    const btn = stopButton({
      key,
      kind: 'transit',
      title: transitRow.badge || T.metroPasses,
      badge: T.metroPasses,
      badgeClass: 'badge-transit',
      fromLine: transitRow.brief || transitRow.fare || ''
    });
    btn.addEventListener('click', () => selectTransit(city.id, true));
    body.append(btn);
  }

  if (city.attractions.length) {
    const label = document.createElement('div');
    label.className = 'stop-group-label';
    label.innerHTML = `<span>${escapeHtml(T.attractions)}</span><span>${escapeHtml(T.timeFromHotel)}</span>`;
    body.append(label);

    for (const attraction of city.attractions) {
      const item = itemById.get(attraction.itemId);
      if (!item) continue;
      const fh = attraction.fromHotel;
      const key = `${city.id}:attraction:${attraction.itemId}`;
      const btn = stopButton({
        key,
        kind: 'sight',
        title: item.title,
        badge: T.event,
        badgeClass: 'badge-sight',
        when: `${item.date || ''}${item.time ? ` · ${item.time}` : ''}`,
        fromLine: `${T.fromHotel}: ${fh.time} · ${fh.mode}${fh.distance ? ` · ${fh.distance}` : ''}`
      });
      btn.addEventListener('click', () => selectStop(city.id, 'attraction', attraction.itemId, true));
      body.append(btn);
    }
  }

  if (city.food?.length) {
    const label = document.createElement('div');
    label.className = 'stop-group-label stop-group-food';
    label.innerHTML = `<span>${escapeHtml(T.foodGroup)}</span><span>${escapeHtml(T.foodOptions)}</span>`;
    body.append(label);

    for (const foodEntry of city.food) {
      const item = itemById.get(foodEntry.itemId);
      if (!item) continue;
      const key = `${city.id}:food:${item.id}`;
      const btn = stopButton({
        key,
        kind: 'food',
        title: item.title,
        badge: T.foodMode,
        badgeClass: 'badge-food',
        when: `${item.date || ''}${item.time ? ` · ${item.time}` : ''}`,
        fromLine: T.foodOptions
      });
      btn.addEventListener('click', () => selectStop(city.id, 'food', item.id, true));
      body.append(btn);
    }
  }

  if (city.departure) {
    const m = transferModeInfo(city.departure.transferId);
    const route = city.departure.route;
    const key = `${city.id}:departure`;
    const btn = stopButton({
      key,
      kind: 'departure',
      title: city.departure.title,
      badge: `${T.departure}${m.key === 'flight' ? ` · ${T.smallFlight}` : m.key === 'train' ? ` · ${T.smallTrain}` : ''}`,
      badgeClass: m.badge,
      when: city.departure.time || '',
      fromLine: route
        ? (route.needsBooking
          ? `⚠ ${T.needToOrder} · ${route.distance}`
          : (route.booked ? `${route.booked} · ${route.distance}` : `${T.from} ${T.hotelLower}: ${route.distance} · ${optionsLabel(route.options.length)}`))
        : '',
      meta: city.departure.code || ''
    });
    btn.addEventListener('click', () => selectStop(city.id, 'departure', null, true));
    body.append(btn);
  }

  toggle.addEventListener('click', () => {
    setCityExpanded(city.id, collapsedCities.has(city.id));
  });

  wrap.append(toggle, body);
  cityUi.set(city.id, { wrap, toggle, body });
  return wrap;
}

function setCityExpanded(cityId, open, persist = true) {
  const ui = cityUi.get(cityId);
  if (!ui) return;
  if (open) collapsedCities.delete(cityId); else collapsedCities.add(cityId);
  ui.wrap.classList.toggle('is-open', open);
  ui.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  ui.body.hidden = !open;
  const caret = ui.toggle.querySelector('.city-caret');
  if (caret) caret.textContent = open ? '▾' : '▸';
  if (persist) saveCollapsedCities();
}

function buildRouteRow(item) {
  const info = modeInfo(item);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `j-route j-route-${modeOf(item)}`;
  button.dataset.key = `route:${item.id}`;
  button.innerHTML = `
    <span class="route-mode badge ${info.badge}">${escapeHtml(info.label)}</span>
    <span class="route-main">
      <span class="route-title">${escapeHtml(item.city || item.title)}</span>
      <span class="route-time">${escapeHtml(item.title)}${item.time ? ` · ${escapeHtml(item.time)}` : ''}</span>
    </span>
    <span class="route-pin" aria-hidden="true">◎</span>`;
  button.addEventListener('click', () => selectRoute(item.id, true));
  return button;
}

function buildTransferRow(tr) {
  const needs = tr.status === 'needs-order';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `j-extra j-transfer ${needs ? 'is-needed' : 'is-booked'}`;
  button.dataset.key = `transfer:${tr.id}`;
  const sub = [tr.date, tr.provider, tr.price].filter(Boolean).join(' · ');
  button.innerHTML = `
    <span class="extra-badge badge ${needs ? 'badge-warn' : 'badge-train'}">${escapeHtml(needs ? T.order : T.transfer)}</span>
    <span class="route-main">
      <span class="extra-title">${escapeHtml(tr.route)}</span>
      <span class="route-time">${escapeHtml(sub)}${needs ? ` · ${T.needToOrderLower}` : ''}</span>
    </span>
    <span class="route-pin" aria-hidden="true">◎</span>`;
  button.addEventListener('click', () => selectTransfer(tr.id, true));
  return button;
}

function buildLoungeRow(rowData) {
  const available = rowData.status === 'available';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `j-extra j-lounge ${available ? 'is-available' : 'is-none'}`;
  button.dataset.key = `lounge:${rowData.id}`;
  button.innerHTML = `
    <span class="extra-badge badge ${available ? 'badge-lounge' : 'badge-lounge-none'}">${escapeHtml(available ? T.lounge : T.noLounge)}</span>
    <span class="route-main">
      <span class="extra-title">${escapeHtml(rowData.place)}</span>
      <span class="route-time">${escapeHtml(available ? (rowData.name || T.loungeAvailable) : (rowData.statusLabel || T.noSuitableLounge))}</span>
    </span>
    <span class="route-pin" aria-hidden="true">◎</span>`;
  button.addEventListener('click', () => selectLounge(rowData.id, true));
  return button;
}

const ARCHIVE_KEY = 'trip-archived-sections';
const readArchived = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(ARCHIVE_KEY) || '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
};
const archivedKeys = readArchived();
const saveArchived = () => {
  try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...archivedKeys])); } catch {}
};
const sectionNodes = new Map();
const orderedSectionKeys = [];

const archiveSection = document.createElement('section');
archiveSection.className = 'archive-section';
archiveSection.hidden = true;
archiveSection.innerHTML = `<div class="archive-head"><span class="archive-title">${escapeHtml(T.archive)}</span><span class="archive-note">${escapeHtml(T.archiveHint)}</span></div>`;
const archiveList = document.createElement('div');
archiveList.className = 'archive-list';
archiveSection.append(archiveList);
els.list.append(archiveSection);

function refreshSections() {
  for (const key of orderedSectionKeys) {
    const node = sectionNodes.get(key);
    if (!node) continue;
    const archived = archivedKeys.has(key);
    node.classList.toggle('is-archived', archived);
    if (archived) archiveList.append(node);
    else els.list.insertBefore(node, archiveSection);
  }
  const count = orderedSectionKeys.reduce((n, key) => n + (archivedKeys.has(key) ? 1 : 0), 0);
  archiveSection.hidden = count === 0;
}

function selectedInsideSection(key) {
  if (!selectedKey) return false;
  const sep = key.indexOf(':');
  if (sep < 0) return false;
  const type = key.slice(0, sep);
  const id = key.slice(sep + 1);
  if (type === 'city') return selectedKey.startsWith(`${id}:`);
  if (type === 'route') return selectedKey === `route:${id}`;
  if (type === 'transfer') return selectedKey === `transfer:${id}`;
  if (type === 'lounge') return selectedKey === `lounge:${id}`;
  return false;
}

function toggleArchive(key) {
  const node = sectionNodes.get(key);
  if (!node) return;
  const willArchive = !archivedKeys.has(key);
  if (willArchive) archivedKeys.add(key); else archivedKeys.delete(key);
  saveArchived();
  if (willArchive && key.startsWith('city:')) {
    const cityId = key.slice(5);
    if (cityUi.has(cityId)) setCityExpanded(cityId, false);
  }
  if (willArchive && selectedInsideSection(key)) {
    clearSelection();
    showOverview();
  }
  refreshSections();
  revealNode(node);
}

function attachLongPress(node, key) {
  let timer = null;
  let resetTimer = null;
  let startX = 0;
  let startY = 0;
  let longFired = false;
  const isHeaderTarget = target => {
    if (!node.classList.contains('j-city')) return true;
    return !!(target instanceof Element && target.closest('.city-toggle'));
  };
  const cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  node.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !isHeaderTarget(event.target)) return;
    cancel();
    startX = event.clientX;
    startY = event.clientY;
    longFired = false;
    timer = setTimeout(() => {
      timer = null;
      longFired = true;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { longFired = false; }, 700);
      toggleArchive(key);
    }, 600);
  });
  node.addEventListener('pointermove', event => {
    if (!timer) return;
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 10) cancel();
  });
  node.addEventListener('pointerup', cancel);
  node.addEventListener('pointercancel', cancel);
  node.addEventListener('pointerleave', cancel);
  node.addEventListener('contextmenu', event => {
    if (isHeaderTarget(event.target)) event.preventDefault();
  });
  node.addEventListener('click', event => {
    if (!longFired) return;
    longFired = false;
    if (resetTimer) clearTimeout(resetTimer);
    event.preventDefault();
    event.stopPropagation();
  }, true);
}

for (const entry of data.journey.flow) {
  let node = null;
  let sectionKey = '';
  if (entry.type === 'city') {
    const city = cityById.get(entry.cityId);
    if (!city) continue;
    node = buildCity(city);
    sectionKey = `city:${city.id}`;
    node.querySelectorAll('[data-key]').forEach(stop => nodeByKey.set(stop.dataset.key, stop));
  } else if (entry.type === 'route') {
    const item = itemById.get(entry.itemId);
    if (!item) continue;
    node = buildRouteRow(item);
    sectionKey = `route:${item.id}`;
    nodeByKey.set(node.dataset.key, node);
  } else if (entry.type === 'transfer') {
    const tr = transferById.get(entry.transferId);
    if (!tr) continue;
    node = buildTransferRow(tr);
    sectionKey = `transfer:${tr.id}`;
    nodeByKey.set(node.dataset.key, node);
  } else if (entry.type === 'lounge') {
    const rowData = loungeById.get(entry.loungeId);
    if (!rowData) continue;
    node = buildLoungeRow(rowData);
    sectionKey = `lounge:${rowData.id}`;
    nodeByKey.set(node.dataset.key, node);
  }
  if (!node) continue;
  node.dataset.sectionKey = sectionKey;
  sectionNodes.set(sectionKey, node);
  orderedSectionKeys.push(sectionKey);
  attachLongPress(node, sectionKey);
}

const firstStay = data.journey.flow.find(e => e.type === 'city' && cityById.get(e.cityId)?.hotel);
if (!hasSavedCityState && firstStay) collapsedCities.delete(firstStay.cityId);
for (const city of data.journey.cities) setCityExpanded(city.id, !collapsedCities.has(city.id), false);
saveCollapsedCities();
refreshSections();


function revealNode(node) {
  if (!node || !els.scroll) return;
  const rect = node.getBoundingClientRect();
  const box = els.scroll.getBoundingClientRect();
  if (rect.top < box.top + 24 || rect.bottom > box.bottom) {
    node.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
  }
}

// ── Карта ─────────────────────────────────────────────────

if (!window.L) {
  document.getElementById('map').innerHTML = `<div style="padding:24px;color:#526071">${escapeHtml(T.mapLoadError)}</div>`;
  throw new Error('Leaflet is not loaded');
}

const L = window.L;
const map = L.map('map', {
  zoomControl: false,
  attributionControl: true,
  minZoom: 2,
  maxZoom: 18,
  worldCopyJump: true
}).setView([39, -40], 3);

L.control.zoom({ position: 'topright' }).addTo(map);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
}).addTo(map);

const overviewLayer = L.layerGroup().addTo(map);
const activeLayer = L.layerGroup().addTo(map);
let overviewBounds = L.latLngBounds([]);
const overviewSeen = new Set();

function markerIcon(color, extraClass = '', label = '') {
  return L.divIcon({
    className: `trip-marker ${extraClass}`.trim(),
    html: `<span class="marker-core" style="--marker-color:${color}">${label ? `<b>${escapeHtml(label)}</b>` : ''}</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    tooltipAnchor: [0, -12]
  });
}

function buildOverview() {
  overviewLayer.clearLayers();
  overviewBounds = L.latLngBounds([]);
  overviewSeen.clear();

  for (const item of data.items) {
    const mapInfo = item.map;
    if (!mapInfo) continue;
    const color = modeInfo(item).color;
    const basePoints = mapInfo.type === 'route'
      ? (Array.isArray(mapInfo.points) ? mapInfo.points : [])
      : mapInfo.type === 'food'
        ? (Array.isArray(mapInfo.places) ? mapInfo.places.map(place => place.coords).filter(Array.isArray) : [])
        : (Array.isArray(mapInfo.coords) ? [mapInfo.coords] : []);

    for (const coord of basePoints) {
      if (!Array.isArray(coord) || coord.length < 2) continue;
      const key = `${Number(coord[0]).toFixed(3)},${Number(coord[1]).toFixed(3)}`;
      if (overviewSeen.has(key)) continue;
      overviewSeen.add(key);
      const latLng = L.latLng(coord[0], coord[1]);
      overviewBounds.extend(latLng);
      L.marker(latLng, {
        icon: markerIcon(color, 'is-overview'),
        interactive: false,
        keyboard: false
      }).addTo(overviewLayer);
    }
  }
  if (overviewBounds.isValid()) map.fitBounds(overviewBounds, { padding: [45, 45], maxZoom: 5, animate: false });
}

function greatCircle(a, b, segments = 48) {
  const toRad = Math.PI / 180;
  const toDeg = 180 / Math.PI;
  const lat1 = a[0] * toRad;
  const lon1 = a[1] * toRad;
  const lat2 = b[0] * toRad;
  const lon2 = b[1] * toRad;
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const d = 2 * Math.asin(Math.min(1, Math.sqrt(h)));
  if (!d || !Number.isFinite(d)) return [a, b];

  const result = [];
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);
    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);
    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * toDeg;
    const lon = Math.atan2(y, x) * toDeg;
    result.push([lat, lon]);
  }
  return result;
}

function addPoint(coord, color, options = {}) {
  if (!Array.isArray(coord) || coord.length < 2) return null;
  const { label = '', extraClass = '', tooltip = '', z = 0 } = options;
  const marker = L.marker(L.latLng(coord[0], coord[1]), {
    icon: markerIcon(color, extraClass, label),
    title: tooltip || undefined,
    zIndexOffset: z
  }).addTo(activeLayer);
  if (tooltip) marker.bindTooltip(tooltip, { direction: 'top', className: 'trip-tooltip', offset: [0, -8] });
  return marker;
}

function addRoadLine(coords, color, weight = 4) {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const line = coords.map(point => L.latLng(point[0], point[1]));
  L.polyline(line, {
    color,
    weight,
    opacity: 0.88,
    lineCap: 'round',
    lineJoin: 'round'
  }).addTo(activeLayer);
  const bounds = L.latLngBounds([]);
  line.forEach(point => bounds.extend(point));
  return bounds;
}

function clearSelection() {
  selectedKey = null;
  activeLayer.clearLayers();
  nodeByKey.forEach(node => node.classList.remove('is-selected'));
  els.card.hidden = true;
}

function showOverview() {
  clearSelection();
  if (!map.hasLayer(overviewLayer)) overviewLayer.addTo(map);
  if (overviewBounds.isValid()) map.fitBounds(overviewBounds, { padding: [45, 45], maxZoom: 5, animate: !reducedMotion });
}

function fitBounds(bounds, maxZoom = 13, fly = true) {
  if (bounds && bounds.isValid()) {
    map.fitBounds(bounds, { padding: [55, 55], maxZoom, animate: fly && !reducedMotion });
  }
}

function hideOverview() {
  if (map.hasLayer(overviewLayer)) map.removeLayer(overviewLayer);
  activeLayer.clearLayers();
}

function setSelectedKey(key) {
  nodeByKey.forEach(node => node.classList.toggle('is-selected', node.dataset.key === key));
  selectedKey = key;
  const node = nodeByKey.get(key);
  revealNode(node);
}

function setCard({ kicker, title, time, desc, baggage = '', links = [], routeLine = '', travel = '' }) {
  els.cardKicker.textContent = kicker || '';
  els.cardTitle.textContent = title || '';
  els.cardTime.textContent = time || '';
  els.cardTime.hidden = !time;
  els.cardDesc.textContent = desc || '';
  if (els.cardBaggage) {
    els.cardBaggage.textContent = baggage || '';
    els.cardBaggage.hidden = !baggage;
  }
  if (els.cardLinks) {
    els.cardLinks.innerHTML = linksHtml(links);
    els.cardLinks.hidden = !els.cardLinks.innerHTML;
  }
  els.cardRoute.textContent = routeLine || '';
  els.cardRoute.hidden = !routeLine;
  els.cardTravel.innerHTML = travel || '';
  els.cardTravel.hidden = !travel;
  els.card.hidden = false;
}

function resetMapForInfo() {
  activeLayer.clearLayers();
  if (!map.hasLayer(overviewLayer)) overviewLayer.addTo(map);
  if (overviewBounds.isValid()) map.fitBounds(overviewBounds, { padding: [45, 45], maxZoom: 5, animate: !reducedMotion });
}

function selectTransfer(id) {
  const tr = transferById.get(id);
  if (!tr) return;
  setSelectedKey(`transfer:${id}`);
  resetMapForInfo();
  const needs = tr.status === 'needs-order';
  setCard({
    kicker: `${tr.date || ''} · ${T.transferLower}`,
    title: tr.route,
    time: tr.statusLabel || (needs ? T.needToOrder : T.booked),
    desc: tr.note || '',
    links: tr.url ? [{ label: T.iwayOrderTerms, url: tr.url }] : [],
    routeLine: [tr.provider, tr.price ? `${T.price}: ${tr.price}` : ''].filter(Boolean).join(' · ')
  });
}

function selectLounge(id) {
  const row = loungeById.get(id);
  if (!row) return;
  setSelectedKey(`lounge:${id}`);
  resetMapForInfo();
  const block = [
    row.terminal || '',
    row.name && row.name !== '—' ? row.name : '',
    row.detail || ''
  ].filter(Boolean).join(' · ');
  setCard({
    kicker: T.lounge,
    title: row.place,
    time: row.statusLabel || '',
    desc: block,
    routeLine: row.programs && row.programs !== '—' ? `${T.access}: ${row.programs}` : ''
  });
}

function selectTransit(cityId) {
  const row = transitByCity.get(cityId);
  if (!row) return;
  const city = cityById.get(cityId);
  setSelectedKey(`${cityId}:transit`);
  resetMapForInfo();
  const links = row.link && row.link.url ? [{ label: row.link.label || T.officialSite, url: row.link.url }] : [];
  const travel = optionsHtml(T.whatToDo, [
    { mode: T.payment, detail: row.payment },
    { mode: T.fare, detail: row.fare },
    { mode: T.whatToDo, detail: row.recommendation }
  ], '');
  setCard({
    kicker: `${city?.name || row.city || ''} · ${T.metroPassesLower}`,
    title: row.badge || T.metroPasses,
    time: '',
    desc: row.summary || '',
    links,
    travel
  });
}

function selectRoute(itemId, fly = true) {
  const item = itemById.get(itemId);
  if (!item) return;
  hideOverview();
  setSelectedKey(`route:${itemId}`);

  const info = modeInfo(item);
  const kicker = [item.date, item.weekday, item.city].filter(Boolean).join(' · ');
  setCard({
    kicker: `${kicker} · ${T.routeKicker}`,
    title: item.title,
    time: item.time || '',
    desc: item.description || '',
    baggage: item.baggage || '',
    links: item.links || []
  });

  const mapInfo = item.map || {};
  if (mapInfo.type === 'route' && Array.isArray(mapInfo.points) && mapInfo.points.length >= 2) {
    const color = info.color;
    const routeBounds = L.latLngBounds([]);
    const coords = mapInfo.points.map(point => L.latLng(point[0], point[1]));

    for (let i = 0; i < coords.length - 1; i++) {
      const a = [coords[i].lat, coords[i].lng];
      const b = [coords[i + 1].lat, coords[i + 1].lng];
      const segment = mapInfo.mode === 'flight' ? greatCircle(a, b, 56) : [a, b];
      L.polyline(segment, {
        color,
        weight: mapInfo.mode === 'flight' ? 2.8 : 4,
        opacity: mapInfo.mode === 'flight' ? 0.86 : 0.9,
        dashArray: mapInfo.mode === 'bus' ? '8 9' : (mapInfo.mode === 'flight' ? '1 7' : null),
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(activeLayer);
      segment.forEach(point => routeBounds.extend(point));
    }

    coords.forEach((latLng, index) => {
      const tooltip = index === 0
        ? (mapInfo.from || T.start)
        : (index === coords.length - 1 ? (mapInfo.to || T.end) : '');
      const marker = L.marker(latLng, {
        icon: markerIcon(color, 'is-endpoint'),
        title: tooltip || undefined
      }).addTo(activeLayer);
      if (tooltip) marker.bindTooltip(tooltip, { direction: 'top', className: 'trip-tooltip', offset: [0, -8] });
    });

    els.cardRoute.hidden = false;
    els.cardRoute.textContent = `${mapInfo.from || T.start} → ${mapInfo.to || T.finish} · ${info.label.toLowerCase()}`;
    fitBounds(routeBounds, mapInfo.mode === 'flight' ? 5 : 8, fly);
  }
}

function selectStop(cityId, type, itemId, fly = true) {
  const city = cityById.get(cityId);
  if (!city) return;
  const key = type === 'attraction' ? `${cityId}:attraction:${itemId}` : `${cityId}:${type}`;
  const hotelItem = city.hotel ? itemById.get(city.hotel.itemId) : null;
  const hotelCoord = hotelItem?.map?.coords;
  const hotelColor = MODES.hotel.color;

  hideOverview();
  setSelectedKey(key);

  if (type === 'arrival' && city.arrival) {
    const hub = city.arrival;
    const info = transferModeInfo(hub.transferId);
    addPoint(hub.coords, info.color, { extraClass: 'is-endpoint', tooltip: hub.title, z: 400 });
    map.setView(L.latLng(hub.coords[0], hub.coords[1]), 13, { animate: fly && !reducedMotion });
    setCard({
      kicker: `${city.name}${city.dates ? ` · ${city.dates}` : ''} · ${T.arrivalLower}`,
      title: hub.title,
      time: hub.time || '',
      desc: hub.description || '',
      baggage: transferBaggage(hub.transferId),
      routeLine: hub.code ? `${T.code}: ${hub.code}` : ''
    });
    return;
  }

  if (type === 'hotel' && city.hotel && hotelItem) {
    const route = city.hotel.route;
    const hub = city.arrival;
    const bounds = L.latLngBounds([]);
    let travel = '';
    let routeLine = '';

    if (route) {
      if (Array.isArray(route.geometry) && route.geometry.length >= 2) {
        const rb = addRoadLine(route.geometry, hotelColor, 4.2);
        if (rb) bounds.extend(rb);
      }
      route.geometry?.forEach(p => bounds.extend(L.latLng(p[0], p[1])));
      travel = optionsHtml(T.howToGetFrom(route.fromTitle), route.options, route.distance, {
        booked: route.booked || '',
        needsBooking: route.needsBooking,
        bookingNote: route.bookingNote || '',
        bookingUrl: route.bookingUrl || ''
      });
      routeLine = `${T.routeLabel}: ${route.fromTitle} → ${T.hotelLower} · ${route.distance}`;
    }
    if (hub) {
      const info = transferModeInfo(hub.transferId);
      addPoint(hub.coords, info.color, { extraClass: 'is-endpoint', tooltip: hub.title, z: 350 });
      bounds.extend(L.latLng(hub.coords[0], hub.coords[1]));
    }
    if (hotelCoord) {
      addPoint(hotelCoord, hotelColor, { extraClass: 'is-hotel', label: 'H', tooltip: hotelItem.title, z: 500 });
      bounds.extend(L.latLng(hotelCoord[0], hotelCoord[1]));
    }

    setCard({
      kicker: `${city.name}${city.dates ? ` · ${city.dates}` : ''} · ${T.hotelLower}`,
      title: hotelItem.title,
      time: hotelItem.time || '',
      desc: hotelItem.description || '',
      links: hotelItem.links || [],
      routeLine,
      travel
    });
    if (bounds.isValid()) fitBounds(bounds, 13, fly);
    else if (hotelCoord) map.setView(L.latLng(hotelCoord[0], hotelCoord[1]), 14, { animate: fly && !reducedMotion });
    return;
  }

  if (type === 'food' && itemId) {
    const item = itemById.get(itemId);
    if (!item) return;
    const places = Array.isArray(item.map?.places) ? item.map.places : [];
    const bounds = L.latLngBounds([]);
    places.forEach((place, index) => {
      if (!Array.isArray(place.coords) || place.coords.length < 2) return;
      addPoint(place.coords, MODES.food.color, { label: String(index + 1), tooltip: place.name, z: 420 });
      bounds.extend(L.latLng(place.coords[0], place.coords[1]));
    });
    setCard({
      kicker: `${city.name} · ${item.date || ''} · ${T.foodGroup}`,
      title: item.title,
      time: `${item.date || ''}${item.time ? ` · ${item.time}` : ''}`,
      desc: item.description || '',
      links: item.links || [],
      routeLine: places.map((place, index) => `${index + 1}. ${place.name}`).join(' · ')
    });
    if (bounds.isValid()) fitBounds(bounds, 14, fly);
    return;
  }

  if (type === 'attraction' && itemId) {
    const item = itemById.get(itemId);
    const attraction = city.attractions.find(a => a.itemId === itemId);
    if (!item || !attraction) return;
    const fh = attraction.fromHotel;
    const targetCoord = item.map?.coords;
    const bounds = L.latLngBounds([]);

    if (Array.isArray(fh.geometry) && fh.geometry.length >= 2) {
      const rb = addRoadLine(fh.geometry, MODES.sight.color, 3.6);
      if (rb) bounds.extend(rb);
      fh.geometry.forEach(p => bounds.extend(L.latLng(p[0], p[1])));
    } else if (hotelCoord && targetCoord) {
      addRoadLine([hotelCoord, targetCoord], MODES.sight.color, 3.2);
    }
    if (hotelCoord) {
      addPoint(hotelCoord, hotelColor, { extraClass: 'is-hotel', label: 'H', tooltip: hotelItem.title, z: 500 });
      bounds.extend(L.latLng(hotelCoord[0], hotelCoord[1]));
    }
    if (targetCoord) {
      addPoint(targetCoord, MODES.sight.color, { tooltip: item.title, z: 400 });
      bounds.extend(L.latLng(targetCoord[0], targetCoord[1]));
    }

    setCard({
      kicker: `${city.name} · ${item.date || ''} · ${T.attractionLower}`,
      title: item.title,
      time: `${item.date || ''}${item.time ? ` · ${item.time}` : ''}`,
      desc: item.description || '',
      links: item.links || [],
      routeLine: `${T.fromHotel}: ${fh.time}${fh.distance ? ` · ${fh.distance}` : ''}`,
      travel: optionsHtml(T.howToGetFromHotel, [{ mode: fh.mode, time: fh.time, detail: fh.detail }], fh.distance)
    });
    if (bounds.isValid()) fitBounds(bounds, 13, fly);
    return;
  }

  if (type === 'departure' && city.departure) {
    const hub = city.departure;
    const route = hub.route;
    const info = transferModeInfo(hub.transferId);
    const bounds = L.latLngBounds([]);
    let travel = '';
    let routeLine = '';

    if (hotelCoord) {
      addPoint(hotelCoord, hotelColor, { extraClass: 'is-hotel', label: 'H', tooltip: hotelItem.title, z: 500 });
      bounds.extend(L.latLng(hotelCoord[0], hotelCoord[1]));
    }
    if (route) {
      if (Array.isArray(route.geometry) && route.geometry.length >= 2) {
        const rb = addRoadLine(route.geometry, info.color, 4);
        if (rb) bounds.extend(rb);
      }
      route.geometry?.forEach(p => bounds.extend(L.latLng(p[0], p[1])));
      travel = optionsHtml(T.howToGetFromHotel, route.options, route.distance, {
        booked: route.booked || '',
        needsBooking: route.needsBooking,
        bookingNote: route.bookingNote || '',
        bookingUrl: route.bookingUrl || ''
      });
      routeLine = `${T.routeLabel}: ${T.hotelLower} → ${hub.title} · ${route.distance}`;
    }
    addPoint(hub.coords, info.color, { extraClass: 'is-endpoint', tooltip: hub.title, z: 400 });
    bounds.extend(L.latLng(hub.coords[0], hub.coords[1]));

    setCard({
      kicker: `${city.name}${city.dates ? ` · ${city.dates}` : ''} · ${T.departureLower}`,
      title: hub.title,
      time: hub.time || '',
      desc: hub.description || '',
      baggage: transferBaggage(hub.transferId),
      routeLine,
      travel
    });
    if (bounds.isValid()) fitBounds(bounds, 12, fly);
  }
}

els.reset.addEventListener('click', showOverview);

function setMapCollapsed(collapsed, persist = true) {
  mapCollapsed = collapsed;
  if (persist) {
    try { localStorage.setItem(MAP_STATE_KEY, collapsed ? '1' : '0'); } catch {}
  }
  syncMapSwitch();
  if (!collapsed) {
    requestAnimationFrame(() => map.invalidateSize({ animate: false }));
  }
}

if (mapSwitch) {
  mapSwitch.addEventListener('click', () => setMapCollapsed(!mapCollapsed));
}

buildOverview();

if (window.ResizeObserver && mapPane) {
  new ResizeObserver(() => map.invalidateSize({ animate: false })).observe(mapPane);
}
window.addEventListener('resize', () => map.invalidateSize({ animate: false }));
