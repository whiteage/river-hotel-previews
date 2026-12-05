// Monochrome signs stay legible over both architectural plates.
const drawings={
  'beach':'<path d="M2.5 16q2 2 4 0t4 0t4 0t4 0t3 0M2.5 20q2 2 4 0t4 0t4 0t4 0t3 0M4 10q4-7 13-4l2.5 3-6.5 1-3-1-6 1Zm8-3-2 9"/>',
  'hotel-pool':'<path d="M3 16q2 2 4 0t4 0t4 0t4 0t2 0M3 20q2 2 4 0t4 0t4 0t4 0t2 0M8 14V5a2 2 0 0 1 4 0m2 9V5a2 2 0 0 1 4 0M8 8h6m-6 4h6"/>',
  hotels:'<path d="M3 20h18M5 20V9l6-5 7 5v11M3.5 9l7.5-6 8 6M8 11h1m4 0h1m-6 3h1m4 0h1M10 20v-3h3v3"/>',
  apartments:'<path d="M2.5 20h19M4.5 20V9.5h15V20M3 9.5l3.2-5h11.6l3.2 5M7.5 12.5h2m5 0h2m-9 3.5h2m5 0h2M11 20v-3h2v3"/>',
  parking:'<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9 17V7.2h4a3.1 3.1 0 0 1 0 6.2H9"/>',
  bath:'<path d="M3 16.5h18l-2 3H5l-2-3Zm3-3c-3-4 3-4 1-8m4 8c-3-4 3-5 1-10m4 10c-3-4 3-5 1-8"/>',
  'room-bath':'<path d="m2 11 10-7 10 7M4.5 10v10h15V10M8 17c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5m4 5c-2-2 2-3 0-5"/>',
  garden:'<path d="M4 19c3-6 7-9 13-13M6 15C3 10 8 5 20 4c-1 10-5 15-12 12M3 21l4-5"/>',
  quay:'<path d="M2 14h20M4 14V7m5 7V8m6 6V8m5 6V7M3 8q3 4 6 0 3 4 6 0 3 4 6 0M2 19q2-2 4 0t4 0t4 0t4 0t4 0"/>',
  pier:'<path d="M3 12h18v3H3zm3 3v5m12-5v5M6 9V5m12 4V5M6 7h12M9 12V9m6 3V9"/>',
  tent:'<path d="M3 15V9m18 6V9M2 10q6-2 10-7 4 5 10 7M3 10q4 2 9 0 5 2 9 0M12 3v3M2.5 18q2.4 2.4 4.8 0 2.4 2.4 4.8 0 2.4 2.4 4.8 0 2.4 2.4 4.6 0"/>',
  pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2.2"/>',
  locator:'<path d="M18.5 9c0 4.5-6.5 11-6.5 11S5.5 13.5 5.5 9a6.5 6.5 0 1 1 13 0Z"/><circle cx="12" cy="9" r="2"/>',
  sun:'<circle cx="12" cy="12" r="3.6"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.8 4.8l1.4 1.4m11.6 11.6 1.4 1.4M4.8 19.2l1.4-1.4M17.8 6.2l1.4-1.4"/>',
  moon:'<path d="M20 14A8.6 8.6 0 0 1 10 3.3 8.7 8.7 0 1 0 20 14Z"/>',
  layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5m-18 4 9 5 9-5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  collapse:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',forward:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  arrow:'<path d="m8 16 8-8m-8 0h8v8"/>',
};
export function icon(name){
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+(drawings[name]||drawings.pin)+'</svg>';
}
export function fillIcons(scope=document){scope.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));}
