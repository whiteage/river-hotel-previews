const languages = ['ru', 'en', 'de', 'zh'];
const requested = new URLSearchParams(location.search).get('lang')?.toLowerCase();
export const lang = languages.includes(requested) ? requested : 'ru';
const languageIndex = languages.indexOf(lang);

const labels = {
  heading: ['Карта территории', 'Resort map', 'Lageplan des Resorts', '度假区地图'],
  summary: ['Откройте территорию RiverSide в Калининграде. Дневная и вечерняя карты, бассейны, гостиничные корпуса, сквер и прогулка вдоль реки.', 'Explore RiverSide in Kaliningrad. See the pools, hotel buildings, gardens and riverfront by day and in the evening.', 'Entdecken Sie RiverSide in Kaliningrad. Der Lageplan zeigt Pools, Hotelgebäude, Gärten und das Flussufer bei Tag und am Abend.', '探索加里宁格勒的 RiverSide 度假区，欣赏泳池、酒店、花园与河滨步道的日间和傍晚景致。'],
  skip: ['Перейти к страницам комплекса', 'Skip to resort pages', 'Zu den Resortseiten springen', '跳至度假区页面导航'],
  siteHome: ['На главную RiverSide', 'RiverSide homepage', 'Zur RiverSide-Startseite', '返回 RiverSide 首页'],
  period: ['Освещение карты', 'Time of day', 'Tageszeit', '地图时段'],
  day: ['День', 'Day', 'Tag', '日间'],
  evening: ['Вечер', 'Evening', 'Abend', '傍晚'],
  map: ['Архитектурная карта', 'Architectural map', 'Architektonischer Lageplan', '建筑总览图'],
  viewport: ['Карта территории. Масштаб меняется кнопками плюс и минус. При увеличении карту можно перемещать.', 'Resort map. Zoom with the plus and minus buttons. When zoomed in, drag the map or use the arrow keys to pan.', 'Lageplan. Mit Plus und Minus können Sie zoomen. Die vergrößerte Karte lässt sich durch Ziehen oder mit den Pfeiltasten verschieben.', '度假区地图。使用加号和减号缩放。放大后可拖动地图，或使用方向键平移。'],
  dayAlt: ['Дневной вид Riverside с реки. За причалом и набережной видны бассейны, сквер и гостиничные корпуса.', 'Daytime view of RiverSide from the river, with the pier and promenade in front of the pools, garden and hotel buildings.', 'RiverSide bei Tag, vom Fluss aus gesehen. Hinter Anleger und Promenade liegen die Pools, der Garten und die Hotelgebäude.', '从河面望去的 RiverSide 日景。码头和河滨步道后方可见泳池、花园与酒店楼群。'],
  eveningAlt: ['Архитектурная визуализация комплекса вечером в том же ракурсе.', 'Evening view of RiverSide from the same vantage point above the river.', 'Abendansicht von RiverSide aus derselben Perspektive über dem Fluss.', '从河面上空的同一视角欣赏 RiverSide 傍晚景致。'],
  credit: ['Архитектурная визуализация', 'Architectural rendering', 'Architekturvisualisierung', '建筑效果图'],
  eveningMap: ['Вечерняя карта', 'Evening map', 'Abendansicht', '傍晚地图'],
  dayMap: ['Дневная карта', 'Daytime map', 'Tagesansicht', '日间地图'],
  showMarkers: ['Показать метки', 'Show markers', 'Markierungen anzeigen', '显示标记'],
  hideMarkers: ['Скрыть метки', 'Hide markers', 'Markierungen ausblenden', '隐藏标记'],
  zoomOut: ['Отдалить', 'Zoom out', 'Verkleinern', '缩小'],
  zoomIn: ['Приблизить', 'Zoom in', 'Vergrößern', '放大'],
  fit: ['Вернуть общий вид', 'Reset map view', 'Gesamtansicht wiederherstellen', '恢复总览'],
  fullscreen: ['На весь экран', 'Full screen', 'Vollbild', '全屏查看'],
  exitFullscreen: ['Выйти из полного экрана', 'Exit full screen', 'Vollbild verlassen', '退出全屏'],
  pages: ['Страницы комплекса', 'Resort pages', 'Resortseiten', '度假区导航'],
  hotel: ['Отель', 'Hotel', 'Hotel', '酒店'],
  lobby: ['Лобби-бар', 'Lobby bar', 'Lobbybar', '大堂吧'],
  bath: ['Суворовская баня', 'Suvorov Bathhouse', 'Suworow-Badehaus', '苏沃洛夫浴场'],
  'private-baths': ['Номерные бани', 'Private bathhouses', 'Private Badehäuser', '私人浴室'],
  restaurant: ['Riverside ресторан', 'RiverSide Restaurant', 'RiverSide-Restaurant', 'RiverSide 餐厅'],
  pool: ['Бассейн', 'Pool', 'Pool', '泳池'],
  beach: ['Пляж', 'Beach', 'Strand', '沙滩'],
  contacts: ['Контакты и парковка', 'Contact and parking', 'Kontakt und Parkplätze', '联系方式与停车'],
  events: ['Мероприятия', 'Events', 'Veranstaltungen', '活动'],
  back: ['К карте', 'Back to the map', 'Zurück zum Lageplan', '返回地图'],
  expand: ['Развернуть изображение', 'Enlarge image', 'Bild vergrößern', '放大图片'],
  collapse: ['Вернуться к карточке', 'Back to place details', 'Zurück zur Ortsansicht', '返回地点详情'],
  prev: ['Предыдущий кадр', 'Previous image', 'Vorheriges Bild', '上一张'],
  next: ['Следующий кадр', 'Next image', 'Nächstes Bild', '下一张'],
  views: ['Ракурсы', 'Gallery views', 'Galerieansichten', '图库视角'],
  retry: ['Повторить', 'Try again', 'Erneut versuchen', '重试'],
  imageError: ['Этот ракурс не загрузился.', 'This image could not be loaded.', 'Dieses Bild konnte nicht geladen werden.', '图片加载失败。'],
  mapError: ['Не удалось загрузить карту. Нажмите переключатель ещё раз.', 'The map could not be loaded. Select the time of day to try again.', 'Der Lageplan konnte nicht geladen werden. Bitte wählen Sie die Tageszeit erneut.', '地图加载失败，请重新选择时段。'],
  placesError: ['Не удалось загрузить места комплекса. Обновите страницу.', 'The list of places could not be loaded. Please refresh the page.', 'Die Ortsliste konnte nicht geladen werden. Bitte aktualisieren Sie die Seite.', '地点列表加载失败，请刷新页面。'],
  loadDay: ['Загружается дневная карта…', 'Loading the daytime map…', 'Tagesansicht wird geladen…', '正在加载日间地图…'],
  loadEvening: ['Загружается вечерняя карта…', 'Loading the evening map…', 'Abendansicht wird geladen…', '正在加载傍晚地图…']
};

export function t(key) {
  return labels[key][languageIndex];
}

export function translateInterface() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  document.title = t('heading') + ' · RiverSide Country Club';
  document.querySelector('meta[name="description"]').content = t('summary');
  for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', t(node.dataset.label));
  for (const node of document.querySelectorAll('[data-title]')) node.title = t(node.dataset.title);
  for (const node of document.querySelectorAll('[data-alt]')) node.alt = t(node.dataset.alt);
  const homePath = "/river-hotel-previews/territory-map-v5" + (lang === 'ru' ? '/' : '/' + lang + '/');
  document.querySelector('.detail-brand').href = homePath;
  if (lang !== 'ru') {
    for (const link of document.querySelectorAll('.service-link[href^="/"]')) {
      link.href = "/river-hotel-previews/territory-map-v5" + '/' + lang + link.getAttribute('href').slice(38);
    }
  }
}

export function localizePlaces(places, translation) {
  if (!translation) return places;
  return places.map(place => {
    const copy = translation.locations[place.id];
    if (!copy || copy.media.length !== place.media.length) throw Error('Incomplete location translation: ' + place.id);
    return {
      ...place, title: copy.title, category: copy.category, description: copy.description,
      media: place.media.map((item, index) => {
        const text = copy.media[index];
        return {...item, title: text.title, caption: text.caption, alt: text.alt || text.caption};
      })
    };
  });
}
