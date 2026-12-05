import {fillIcons} from './icons.js';
import {startMap,loadDayPlate} from './flat-map.js?v=perimeter-1';
import {createDetail} from './detail.js';
import {lang, t, localizePlaces, translateInterface} from './i18n.js';
import {bindEmbed} from './embed.js?v=842e6e0118b5';
import {imageReady} from './image-ready.js';

translateInterface();
fillIcons();
const schematic=document.documentElement.dataset.embed==='1';
const dayImage=schematic?null:loadDayPlate();
async function read(url){
  const response=await fetch(url);
  if(!response.ok)throw Error('HTTP '+response.status+' · '+url);
  return response.json();
}
function preloadGalleryPreviews(places){
  const connection=navigator.connection;
  if(connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType))return;
  const firstPreviews=new Set(places.map(place=>place.media[0]?.thumb).filter(Boolean));
  for(const url of firstPreviews){
    const preview=new Image();
    preview.fetchPriority='low';
    preview.src=url;
  }
}
try{
  const [projection,content,translation]=await Promise.all([
    read(schematic?'map/satellite.json':'map/atlas/locations.json'),read('content.json'),lang==='ru'?null:read('locales/'+lang+'.json')
  ]);
  const places=localizePlaces(content.locations,translation);
  const open=createDetail(places);
  startMap(projection,places,open,schematic);
  if(dayImage)imageReady(dayImage).then(()=>preloadGalleryPreviews(places),()=>{});
  else preloadGalleryPreviews(places);
}catch(error){
  if(schematic){
    document.querySelector('#regions').setAttribute('hidden','');
    document.querySelector('#plates').dataset.fallback='';
    loadDayPlate();
  }
  const status=document.querySelector('#map-status');status.hidden=false;status.textContent=t('placesError');
  console.error(error);
}
bindEmbed();
