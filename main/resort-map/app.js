import {fillIcons} from './icons.js';
import {startMap,loadDayPlate} from './flat-map.js?v=map-dialog';
import {createDetail} from './detail.js?v=map-links';
import {lang, t, localizePlaces, translateInterface} from './i18n.js';
import {bindEmbed} from './embed.js?v=map-dialog';
import {imageReady} from './image-ready.js';

translateInterface();
fillIcons();
const schematic=document.documentElement.dataset.embed==='1';
const dayImage=schematic?null:loadDayPlate();
async function read(url,options){
  const response=await fetch(url,options);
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
  const preview=!schematic && window.parent!==window && new URLSearchParams(location.search).get('preview')==='1';
  const [projection,content,translation,changes]=await Promise.all([
    read(schematic?'map/satellite.json':'map/atlas/locations.json'),read('content.json'),lang==='ru'?null:read('locales/'+lang+'.json'),
    null
  ]);
  const places=localizePlaces(content.locations,translation);
  const original=preview ? structuredClone(places) : null;
  function applyLocations(locations){
    for(const [i,place] of places.entries()){
      const info=locations[i];
      if(!info)continue;
      place.title=info.title;place.description=info.description;place.category=info.category;
      for(const [n,item] of place.media.entries()){
        const photo=info.photos[n];
        if(!photo)continue;
        if(original)Object.assign(item,original[i].media[n]);
        if(photo.title!==item.title)item.caption=photo.title;
        item.title=photo.title;item.alt=photo.alt;
        if(photo.src!=='/river-hotel-previews/main/resort-map/'+item.webp.split('?')[0]){
          item.thumb=item.webp=photo.src;item.sources={avif:[],webp:[]};
        }
      }
    }
  }
  if(Array.isArray(changes?.locations))applyLocations(changes.locations);
  const {open,refresh}=createDetail(places,changes?.links);
  startMap(projection,places,open,schematic);
  if(preview){
    window.addEventListener('message',event=>{
      if(event.source!==window.parent || event.origin!==location.origin || event.data?.type!=='riverside:map-content')return;
      applyLocations(event.data.locations);
      for(const place of places){
        const marker=document.querySelector('.marker[data-place="'+place.id+'"]');
        if(!marker)continue;
        marker.setAttribute('aria-label',place.title);
        marker.querySelector('em').textContent=place.title;
      }
      refresh();
    });
    document.querySelector('#detail-action').addEventListener('click',event=>event.preventDefault());
    window.parent.postMessage({type:'riverside:map-ready'},location.origin);
  }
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

