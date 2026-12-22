// Интерфейс маршрута: таблица слева, карта справа.
// Данные приходят только после расшифровки payload.enc (window.__TRIP__).
const loading = document.getElementById('loading');
const data = window.__TRIP__;

if (!data || !Array.isArray(data.items)) {
  if (loading) loading.textContent = 'Не удалось прочитать данные маршрута.';
  throw new Error('Trip payload is missing');
}

if (loading) loading.remove();

const MODES = {
  flight: { label: 'Самолёт', color: '#2563eb', badge: 'badge-flight' },
  train: { label: 'Поезд', color: '#047857', badge: 'badge-train' },
  bus: { label: 'Автобус', color: '#c2410c', badge: 'badge-bus' },
  sight: { label: 'Событие', color: '#7c3aed', badge: 'badge-sight' },
  hotel: { label: 'Отель', color: '#be185d', badge: 'badge-hotel' }
};

const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const els = {
  title: document.getElementById('trip-title'),
  subtitle: document.getElementById('trip-subtitle'),
  updated: document.getElementById('trip-updated'),
  filters: document.getElementById('filters'),
  tbody: document.getElementById('timeline-body'),
  empty: document.getElementById('empty-filter'),
  card: document.getElementById('map-card'),
  cardKicker: document.getElementById('map-card-kicker'),
  cardTitle: document.getElementById('map-card-title'),
  cardTime: document.getElementById('map-card-time'),
  cardDesc: document.getElementById('map-card-desc'),
  cardRoute: document.getElementById('map-card-route'),
  cardTravel: document.getElementById('map-card-travel'),
  reset: document.getElementById('map-reset')
};

if (data.meta) {
  els.title.textContent = data.meta.title || 'Личный маршрут';
  els.subtitle.textContent = data.meta.subtitle || '';
  els.updated.textContent = data.meta.updated ? `Обновлено ${data.meta.updated}` : '';
  if (data.meta.title) document.title = data.meta.title;
}

const escapeHtml = value => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const modeOf = item => {
  if (item.kind === 'hotel') return 'hotel';
  if (item.kind === 'transfer') return MODES[item.mode] ? item.mode : 'flight';
  return 'sight';
};
const modeInfo = item => MODES[modeOf(item)] || MODES.sight;

function travelListHtml(travel, className = 'hotel-travel') {
  if (!Array.isArray(travel) || !travel.length) return '';
  return `
    <div class="${className}">
      <div class="travel-head">Как добраться до плана</div>
      <ul>
        ${travel.map(row => `
          <li>
            <span class="travel-to">${escapeHtml(row.to)}</span>
            <span class="travel-way">${escapeHtml(row.mode)}${row.time ? ` · ${escapeHtml(row.time)}` : ''}</span>
            ${row.detail ? `<span class="travel-detail">${escapeHtml(row.detail)}</span>` : ''}
          </li>`).join('')}
      </ul>
    </div>`;
}

// ── Таблица слева ─────────────────────────────────────────

const rowById = new Map();
let filter = 'all';
let selectedId = null;

for (const item of data.items) {
  const mode = modeOf(item);
  const info = modeInfo(item);
  const isTransfer = item.kind === 'transfer';
  const isHotel = item.kind === 'hotel';
  const badgeText = isHotel ? 'Отель' : (isTransfer ? `Переезд · ${info.label}` : 'Событие');

  const tr = document.createElement('tr');
  tr.dataset.id = item.id;
  tr.dataset.kind = item.kind;
  tr.tabIndex = 0;
  tr.setAttribute('aria-label', `${item.date}: ${item.title}. Показать на карте`);

  const tdDate = document.createElement('td');
  tdDate.innerHTML = `<span class="date-main">${escapeHtml(item.date)}</span><span class="date-dow">${escapeHtml(item.weekday || '')}</span>`;

  const tdEvent = document.createElement('td');
  const links = Array.isArray(item.links) ? item.links : [];
  const linksHtml = links.length
    ? `<div class="event-links">${links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`).join('')}</div>`
    : '';
  const hotelTravelHtml = isHotel ? travelListHtml(item.travel) : '';

  tdEvent.innerHTML = `
    <div class="event-head">
      <span class="badge ${info.badge}">${escapeHtml(badgeText)}</span>
      <span class="event-title">${escapeHtml(item.title)}</span>
    </div>
    ${item.city ? `<div class="event-city">${escapeHtml(item.city)}</div>` : ''}
    ${item.time ? `<div class="event-time">${escapeHtml(item.time)}</div>` : ''}
    ${item.description ? `<p class="event-desc">${escapeHtml(item.description)}</p>` : ''}
    ${hotelTravelHtml}
    ${linksHtml}
  `;

  tdEvent.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', event => event.stopPropagation());
  });

  tr.append(tdDate, tdEvent);
  tr.addEventListener('click', () => selectItem(item.id, true));
  tr.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectItem(item.id, true);
    }
  });

  els.tbody.append(tr);
  rowById.set(item.id, tr);
}

els.filters.hidden = false;
els.filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  els.filters.querySelectorAll('button').forEach(b => b.classList.toggle('is-active', b === button));
  applyFilter();
});

function applyFilter() {
  let visible = 0;
  for (const item of data.items) {
    const tr = rowById.get(item.id);
    const show = filter === 'all' || item.kind === filter;
    tr.classList.toggle('is-hidden', !show);
    if (show) visible += 1;
  }
  els.empty.hidden = visible > 0;
}

// ── Карта ─────────────────────────────────────────────────

if (!window.L) {
  document.getElementById('map').innerHTML = '<div style="padding:24px;color:#526071">Не удалось загрузить библиотеку карты.</div>';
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
const bounds = L.latLngBounds([]);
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
    const points = mapInfo.type === 'route'
      ? (Array.isArray(mapInfo.points) ? mapInfo.points : [])
      : (Array.isArray(mapInfo.coords) ? [mapInfo.coords] : []);

    for (const coord of points) {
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

function clearSelection() {
  selectedId = null;
  activeLayer.clearLayers();
  rowById.forEach(tr => tr.classList.remove('is-selected'));
  els.card.hidden = true;
}

function showOverview() {
  clearSelection();
  activeLayer.clearLayers();
  if (!map.hasLayer(overviewLayer)) overviewLayer.addTo(map);
  if (overviewBounds.isValid()) map.fitBounds(overviewBounds, { padding: [45, 45], maxZoom: 5, animate: !reducedMotion });
}

function selectItem(id, fly = true) {
  const item = data.items.find(x => x.id === id);
  if (!item) return;
  if (map.hasLayer(overviewLayer)) map.removeLayer(overviewLayer);
  activeLayer.clearLayers();

  selectedId = id;
  rowById.forEach((tr, rowId) => tr.classList.toggle('is-selected', rowId === id));
  const row = rowById.get(id);
  if (row && row.scrollIntoView) {
    const rect = row.getBoundingClientRect();
    const scrollBox = document.getElementById('timeline-scroll').getBoundingClientRect();
    if (rect.top < scrollBox.top + 36 || rect.bottom > scrollBox.bottom) {
      row.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  const info = modeInfo(item);
  const isHotel = item.kind === 'hotel';
  const kicker = [item.date, item.weekday, item.city].filter(Boolean).join(' · ');
  els.cardKicker.textContent = `${kicker}${item.kind === 'transfer' ? ' · переезд' : (isHotel ? ' · отель' : '')}`;
  els.cardTitle.textContent = item.title;
  els.cardTime.textContent = item.time || '';
  els.cardDesc.textContent = item.description || '';
  els.card.hidden = false;

  if (isHotel && Array.isArray(item.travel) && item.travel.length) {
    els.cardTravel.innerHTML = travelListHtml(item.travel, 'map-card-travel-inner');
    els.cardTravel.hidden = false;
  } else {
    els.cardTravel.hidden = true;
    els.cardTravel.innerHTML = '';
  }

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
        ? (mapInfo.from || 'Начало')
        : (index === coords.length - 1 ? (mapInfo.to || 'Конец') : '');
      const marker = L.marker(latLng, {
        icon: markerIcon(color, 'is-endpoint'),
        title: tooltip
      }).addTo(activeLayer);
      if (tooltip) marker.bindTooltip(tooltip, { direction: 'top', className: 'trip-tooltip', offset: [0, -8] });
    });

    els.cardRoute.hidden = false;
    els.cardRoute.textContent = `${mapInfo.from || 'Начало'} → ${mapInfo.to || 'Финиш'} · ${info.label.toLowerCase()}`;

    if (routeBounds.isValid()) {
      map.fitBounds(routeBounds, {
        padding: [55, 55],
        maxZoom: mapInfo.mode === 'flight' ? 5 : 8,
        animate: fly && !reducedMotion
      });
    }
  } else if (Array.isArray(mapInfo.coords) && mapInfo.coords.length >= 2) {
    const latLng = L.latLng(mapInfo.coords[0], mapInfo.coords[1]);
    const marker = L.marker(latLng, {
      icon: markerIcon(info.color, isHotel ? 'is-hotel' : '', isHotel ? 'H' : ''),
      title: item.title,
      zIndexOffset: 500
    }).addTo(activeLayer);
    marker.bindTooltip(item.title, { direction: 'top', className: 'trip-tooltip', offset: [0, -9] });

    if (isHotel) {
      const contextEvents = data.items.filter(ev => ev.kind === 'event'
        && ev.area === item.area
        && ev.map && ev.map.type === 'point'
        && Array.isArray(ev.map.coords) && ev.map.coords.length >= 2);
      const fitPoints = [latLng];
      contextEvents.forEach(ev => {
        const point = L.latLng(ev.map.coords[0], ev.map.coords[1]);
        fitPoints.push(point);
        const contextMarker = L.marker(point, {
          icon: markerIcon('#7c3aed', 'is-context'),
          title: ev.title,
          riseOnHover: true,
          zIndexOffset: 200
        }).addTo(activeLayer);
        contextMarker.bindTooltip(ev.title, { direction: 'top', className: 'trip-tooltip', offset: [0, -7] });
      });
      if (contextEvents.length) {
        els.cardRoute.hidden = false;
        els.cardRoute.textContent = `На карте: H — отель; фиолетовые точки — места событий (${contextEvents.length})`;
        map.fitBounds(L.latLngBounds(fitPoints), {
          padding: [60, 60],
          maxZoom: 12,
          animate: fly && !reducedMotion
        });
      } else {
        els.cardRoute.hidden = true;
        els.cardRoute.textContent = '';
        map.setView(latLng, Number(mapInfo.zoom) || 13, { animate: fly && !reducedMotion });
      }
    } else {
      els.cardRoute.hidden = true;
      els.cardRoute.textContent = '';
      map.setView(latLng, Number(mapInfo.zoom) || 13, { animate: fly && !reducedMotion });
    }
  }
}

els.reset.addEventListener('click', showOverview);

buildOverview();
applyFilter();

const mapPane = document.querySelector('.map-pane');
if (window.ResizeObserver && mapPane) {
  new ResizeObserver(() => map.invalidateSize({ animate: false })).observe(mapPane);
}
window.addEventListener('resize', () => map.invalidateSize({ animate: false }));
