import {icon} from './icons.js';
import {t} from './i18n.js';
import {imageReady} from './image-ready.js';

const svgNS='http://www.w3.org/2000/svg';
const widths=[960,1600,2560,3840];
const dayWidths=[...widths,5760,7680];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const directory='map/c/';
const sourceSet=(period,ext)=>(period==='day'?dayWidths:widths).map(w=>directory+period+'-'+w+'.'+ext+' '+w+'w').join(', ');

export function loadDayPlate(){
  const plate=document.querySelector('.plate[data-period="day"]');
  plate.querySelector('source').srcset=sourceSet('day','avif');
  const image=plate.querySelector('img');
  image.srcset=sourceSet('day','webp');image.src=directory+'day-1600.webp';
  return image;
}

export function startMap(projection,places,openPlace,schematic){
  const view=document.querySelector('#viewport'),surface=document.querySelector('#surface'),pins=document.querySelector('#markers');
  const regions=document.querySelector('#regions'),leaders=document.querySelector('#leaders');
  const details=document.querySelector('#map-details');
  const atlas=document.querySelector('#atlas'),plates=document.querySelector('#plates'),status=document.querySelector('#map-status');
  const items=[],pointers=new Map(),zoneGroups=new Map();
  let scale=1,tx=0,ty=0,width=0,height=0,period='day',swap=0,shown=true,zoomTouch=null,tap=null;
  let hovered=null,focused=null;
  const [originX,originY,coordinateWidth,coordinateHeight]=projection.viewBox??[0,0,1,1];
  const polygonScale=projection.viewBox?1:1000;
  if(projection.viewBox)regions.setAttribute('viewBox',projection.viewBox.join(' '));
  const ratio=projection.viewBox?coordinateWidth/coordinateHeight:projection.width/projection.height;
  document.documentElement.style.setProperty('--ratio',String(ratio));
  function highlight(){
    const target=hovered??focused;
    for(const [zone,group] of zoneGroups)group.classList.toggle('active',zone===target?.zone);
    for(const item of items){
      const on=item.id===target?.marker;
      item.marker.classList.toggle('active',on&&!target.preview);
      item.marker.classList.toggle('preview',on&&target.preview);
    }
  }
  function bindHighlight(node,zone,marker,preview=false){
    const target={zone,marker,preview};
    node.addEventListener('pointerenter',event=>{
      if(event.pointerType==='touch')return;
      hovered=target;highlight();
    });
    node.addEventListener('pointerleave',()=>{
      if(hovered===target){hovered=null;highlight();}
    });
    node.addEventListener('focus',()=>{focused=target;highlight();});
    node.addEventListener('blur',()=>{
      if(focused===target){focused=null;highlight();}
    });
  }
  function addRegion(id,polygons){
    const group=document.createElementNS(svgNS,'g');
    group.dataset.zone=id;
    for(const polygon of polygons){
      const shape=document.createElementNS(svgNS,'polygon');shape.setAttribute('points',polygon.map(p=>p.map(n=>(n*polygonScale).toFixed(2)).join(',')).join(' '));group.append(shape);
    }
    regions.insertBefore(group,details);
    zoneGroups.set(id,group);
  }
  function addPlace(place){
    const geo=projection.locations[place.id];
    if(!geo)throw Error('Не найдена проекция объекта '+place.id);
    addRegion(place.id,geo.polygons);
    const marker=document.createElement('button');
    marker.type='button';marker.className='marker';
    marker.dataset.place=place.id;marker.setAttribute('aria-label',place.title);marker.setAttribute('aria-haspopup','dialog');
    marker.innerHTML=icon(place.id);
    const tip=document.createElement('em');tip.textContent=place.title;marker.append(tip);pins.append(marker);
    let lastTouchOpen=-Infinity;
    marker.addEventListener('pointerup',event=>{
      if(event.pointerType!=='touch'||!event.isPrimary||suppressTap||!tap||tap.moved||pointers.size!==1)return;
      event.preventDefault();
      lastTouchOpen=performance.now();
      openPlace(place.id,marker);
    });
    bindHighlight(marker,place.id,place.id);
    marker.addEventListener('click',event=>{
      if(event.detail&&performance.now()-lastTouchOpen<650)return;
      openPlace(place.id,marker);
    });
    const line=document.createElementNS(svgNS,'line'),dot=document.createElementNS(svgNS,'circle');
    dot.setAttribute('r','2.4');leaders.append(line,dot);
    const [x,y]=geo.point;
    const point=[(x-originX)/coordinateWidth,(y-originY)/coordinateHeight];
    items.push({id:place.id,point,marker,line,dot});
  }
  const serviceRegions=Object.entries(projection.serviceRegions??{});
  if(schematic)for(const [id,polygons] of serviceRegions)addRegion(id,polygons);
  places.forEach(addPlace);
  if(!schematic){
    addRegion('east-hotel',[projection.locations.hotels.polygons[1]]);
    for(const [id,polygons] of serviceRegions)addRegion(id,polygons);
    for(const link of document.querySelectorAll('#service-list a[data-zone]')){
      const {zone,marker=zone}=link.dataset;
      bindHighlight(link,zone,marker,true);
    }
  }

  // Screen-space marker heads keep their touch size. The leader terminates at the
  // true camera projection if two neighbouring heads would otherwise intersect.
  function draw(){
    const previousWidth=width,previousHeight=height;
    width=view.clientWidth;height=view.clientHeight;
    if(previousWidth&&previousHeight){tx*=width/previousWidth;ty*=height/previousHeight;}
    tx=clamp(tx,width*(1-scale),0);ty=clamp(ty,height*(1-scale),0);
    surface.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
    view.classList.toggle('zoomed',scale>1.001);
    document.querySelector('#minus').disabled=scale<=1.001;document.querySelector('#plus').disabled=scale>=3.999;
    document.querySelector('#scale').textContent=Math.round(scale*100)+'%';
    const head=window.matchMedia('(max-width:599px)').matches?15:18,used=[];
    for(const item of items){
      const x=item.point[0]*width*scale+tx,y=item.point[1]*height*scale+ty;
      const invisible=x<0||x>width||y<0||y>height||!shown;
      item.marker.hidden=invisible;
      if(invisible){item.line.style.display=item.dot.style.display='none';continue;}
      let best=null,score=Infinity;
      const step=head*1.25;
      for(const [dx,dy] of [[0,0],[0,-step],[step,0],[-step,0],[0,step],[step,-step],[-step,step],[step,step],[-step,-step],[0,-2*step],[2*step,0],[-2*step,0],[0,2*step]]){
        const px=clamp(x+dx,head+2,width-head-2),py=clamp(y+dy,head+2,height-head-2);
        const penalty=used.reduce((sum,b)=>sum+Math.max(0,2*head+5-Math.hypot(px-b[0],py-b[1]))**2*20,0);
        const cost=penalty+Math.hypot(px-x,py-y);
        if(cost<score){score=cost;best=[px,py];}
        if(cost<.01)break;
      }
      const [px,py]=best;used.push(best);item.marker.style.left=px+'px';item.marker.style.top=py+'px';
      item.marker.classList.toggle('tip-left',px<95);item.marker.classList.toggle('tip-right',px>width-95);item.marker.classList.toggle('tip-below',py<48);
      const displaced=Math.hypot(px-x,py-y)>head*.65;item.line.style.display=item.dot.style.display=displaced?'':'none';
      if(displaced){item.line.setAttribute('x1',x);item.line.setAttribute('y1',y);item.line.setAttribute('x2',px);item.line.setAttribute('y2',py);item.dot.setAttribute('cx',x);item.dot.setAttribute('cy',y);}
    }
  }
  let lastSizes=0;
  function chooseResolution(){
    if(schematic)return;
    const size=Math.min(dayWidths[dayWidths.length-1],Math.ceil(width*scale));
    if(!size||size===lastSizes)return;
    lastSizes=size;
    for(const pic of plates.children)for(const node of pic.querySelectorAll('source,img'))node.sizes=size+'px';
  }
  const observer=new ResizeObserver(()=>{draw();chooseResolution();});observer.observe(view);
  function zoom(next,x=width/2,y=height/2){
    const value=clamp(next,1,4),factor=value/scale;tx=x-(x-tx)*factor;ty=y-(y-ty)*factor;scale=value;
    draw();chooseResolution();
  }
  function local(e){const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  document.querySelector('#plus').onclick=()=>zoom(scale*1.5);document.querySelector('#minus').onclick=()=>zoom(scale/1.5);document.querySelector('#fit').onclick=()=>zoom(1);
  view.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!document.fullscreenElement&&!atlas.classList.contains('full-view'))return;
    e.preventDefault();const [x,y]=local(e);zoom(scale*Math.exp(-clamp(e.deltaY,-150,150)*.0026),x,y);
  },{passive:false});
  view.addEventListener('dblclick',e=>{if(!e.target.closest('button'))zoom(scale>1.5?1:2,...local(e));});
  let suppressTap=false;
  view.addEventListener('click',e=>{
    if(suppressTap&&e.detail){e.preventDefault();e.stopPropagation();}
  },true);
  view.addEventListener('pointerdown',e=>{
    const onMarker=e.target.closest('button');
    if(!pointers.size)suppressTap=false;
    if(e.button!==0||(onMarker&&e.pointerType!=='touch'))return;
    const p=local(e);pointers.set(e.pointerId,p);
    if(!onMarker)view.setPointerCapture(e.pointerId);
    if(pointers.size===2){
      suppressTap=true;
      const [a,b]=[...pointers.values()],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
      zoomTouch={distance:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),scale,x:(cx-tx)/scale,y:(cy-ty)/scale};tap=null;
    }else{tap={p,t:performance.now(),moved:false};}
  });
  view.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const next=local(e);pointers.set(e.pointerId,next);
    if(pointers.size===2&&zoomTouch){
      const [a,b]=[...pointers.values()];scale=clamp(zoomTouch.scale*Math.hypot(a[0]-b[0],a[1]-b[1])/zoomTouch.distance,1,4);
      tx=(a[0]+b[0])/2-zoomTouch.x*scale;ty=(a[1]+b[1])/2-zoomTouch.y*scale;draw();
    }else if(scale>1){tx+=next[0]-old[0];ty+=next[1]-old[1];draw();view.classList.add('dragging');}
    if(tap&&Math.hypot(next[0]-tap.p[0],next[1]-tap.p[1])>7){tap.moved=true;if(e.pointerType==='touch')suppressTap=true;}
  });
  let lastTap=null;
  function finishPointer(e){
    if(!pointers.has(e.pointerId))return;
    if(e.type==='pointerup'&&e.pointerType==='touch'&&!e.target.closest('button')&&tap&&!tap.moved&&performance.now()-tap.t<300){
      if(lastTap&&performance.now()-lastTap.t<350&&Math.hypot(tap.p[0]-lastTap.p[0],tap.p[1]-lastTap.p[1])<28){zoom(scale>1.5?1:2,...tap.p);lastTap=null;}else lastTap=tap;
    }
    pointers.delete(e.pointerId);zoomTouch=null;tap=null;view.classList.remove('dragging');chooseResolution();
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(ev,finishPointer);
  view.addEventListener('keydown',e=>{
    if(e.target!==view)return;
    if(['+','=','-','0','Home','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      if(e.key==='+'||e.key==='=')zoom(scale*1.5);else if(e.key==='-')zoom(scale/1.5);else if(e.key==='0'||e.key==='Home')zoom(1);
      else{tx+=({ArrowLeft:55,ArrowRight:-55}[e.key]||0);ty+=({ArrowUp:55,ArrowDown:-55}[e.key]||0);draw();}
    }
  });
  document.querySelector('#labels').onclick=e=>{
    shown=!shown;e.currentTarget.setAttribute('aria-pressed',String(shown));e.currentTarget.title=t(shown?'hideMarkers':'showMarkers');
    hovered=null;focused=null;highlight();draw();
  };
  async function changePeriod(next){
    const ticket=++swap;
    if(next===period){status.hidden=true;return;}
    let pic=plates.querySelector('[data-period="'+next+'"]');
    if(!pic){
      pic=document.createElement('picture');pic.className='plate';pic.dataset.period=next;
      const source=document.createElement('source');source.type='image/avif';source.srcset=sourceSet(next,'avif');source.sizes=lastSizes+'px';
      const img=document.createElement('img');img.sizes=lastSizes+'px';img.srcset=sourceSet(next,'webp');img.src=directory+next+'-1600.webp';
      img.alt=t(next==='evening'?'eveningAlt':'dayAlt');img.draggable=false;
      pic.append(source,img);plates.append(pic);
    }
    status.hidden=false;status.textContent=t(next==='evening'?'loadEvening':'loadDay');
    try{await imageReady(pic.querySelector('img'));}
    catch{if(ticket===swap){status.hidden=false;status.textContent=t('mapError');pic.remove();}return;}
    if(ticket!==swap)return;
    period=next;for(const item of plates.children)item.classList.toggle('showing',item===pic);
    for(const id of ['day','evening'])document.getElementById(id).setAttribute('aria-pressed',String(id===next));
    const quick=document.querySelector('#full-period');quick.innerHTML=icon(next==='day'?'moon':'sun');quick.title=t(next==='day'?'eveningMap':'dayMap');quick.setAttribute('aria-label',quick.title);
    status.hidden=true;
  }
  if(!schematic){
    for(const id of ['day','evening'])document.getElementById(id).onclick=()=>changePeriod(id);
    document.querySelector('#full-period').onclick=()=>changePeriod(period==='day'?'evening':'day');
  }
  const full=document.querySelector('#fullscreen');
  async function toggleFull(){
    if(document.fullscreenElement){await document.exitFullscreen();return;}
    if(atlas.classList.contains('full-view')){atlas.classList.remove('full-view');document.body.classList.remove('in-full');syncFull();return;}
    try{if(!atlas.requestFullscreen)throw Error();await atlas.requestFullscreen();}
    catch{atlas.classList.add('full-view');document.body.classList.add('in-full');syncFull();}
  }
  function syncFull(){const on=!!document.fullscreenElement||atlas.classList.contains('full-view');full.innerHTML=icon(on?'collapse':'expand');full.setAttribute('aria-label',t(on?'exitFullscreen':'fullscreen'));full.title=full.getAttribute('aria-label');}
  full.onclick=toggleFull;document.addEventListener('fullscreenchange',syncFull);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&atlas.classList.contains('full-view')&&!document.querySelector('dialog[open]'))toggleFull();});
  draw();
}
