import {icon} from './icons.js';
import {lang, t} from './i18n.js';
import {imageReady} from './image-ready.js';

const placeSections = {
  beach: ['/river-beach/', 'beach'],
  'room-bath': ['https://suvorovskaya-banya.ru/nomernye-bani', 'private-baths'],
  hotels: ['/hotel/', 'hotel'],
  apartments: ['/hotel/', 'hotel'],
  parking: ['/contacts/', 'contacts'],
  bath: ['https://suvorovskaya-banya.ru/', 'bath'],
  tent: ['https://suvorovskaya-banya.ru/about', 'bath'],
  garden: ['/river-beach/', 'beach'],
  quay: ['/river-beach/', 'beach'],
  pier: ['/events/', 'events'],
};

function keepFinalWords(text) {
  return text.replace(/\S+ \S+$/u, ending => ending.length <= 25 ? ending.replace(' ', '\u00a0') : ending);
}

export function createDetail(places,links){
  const byId=new Map(places.map(place=>[place.id,place]));
  const dialog=document.querySelector('#detail');
  const stage=document.querySelector('#media-stage');
  const frame=document.querySelector('.visual');
  const thumbs=document.querySelector('#thumbs');
  const caption=document.querySelector('#caption');
  const position=document.querySelector('#position');
  const expand=document.querySelector('#media-expand');
  const back=document.querySelector('#return');
  const title=document.querySelector('#detail-title');
  const action=document.querySelector('#detail-action');
  let current=null,index=0,revision=0,returnFocus=null;

  function fitTitle(){
    if(!dialog.open||!title.clientWidth)return;
    title.style.removeProperty('font-size');
    if(title.scrollWidth>title.clientWidth){
      const natural=parseFloat(getComputedStyle(title).fontSize);
      title.style.fontSize=Math.floor(natural*(title.clientWidth-2)/title.scrollWidth)+'px';
    }
  }
  let priorWidth=0;
  new ResizeObserver(([entry])=>{
    const width=entry.contentRect.width;
    if(width!==priorWidth){priorWidth=width;fitTitle();}
  }).observe(title);
  document.fonts.ready.then(fitTitle);
  document.fonts.addEventListener('loadingdone',fitTitle);

  function imageSizes(){
    return Math.ceil(frame.getBoundingClientRect().width || window.innerWidth)+'px';
  }
  function updateSizes(){
    for(const node of stage.querySelectorAll('[srcset]'))node.sizes=imageSizes();
  }
  new ResizeObserver(updateSizes).observe(frame);

  function setExpanded(on){
    dialog.classList.toggle('media-expanded',on);
    expand.setAttribute('aria-pressed',String(on));
    expand.title=t(on?'collapse':'expand');
    expand.setAttribute('aria-label',expand.title);
    expand.innerHTML=icon(on?'collapse':'expand');
    updateSizes();
  }
  expand.addEventListener('click',()=>setExpanded(!dialog.classList.contains('media-expanded')));

  function pictureFor(item){
    const picture=document.createElement('picture');
    picture.className='gallery-image';
    const source=document.createElement('source'),image=document.createElement('img');
    const srcset=entries=>entries.map(entry=>entry.url+' '+entry.width+'w').join(', ');
    const sizes=imageSizes();
    source.type='image/avif';source.sizes=sizes;source.srcset=srcset(item.sources.avif);
    image.fetchPriority='high';image.decoding='async';image.draggable=false;image.alt=item.alt||item.title;image.title=item.title;
    image.width=item.width;image.height=item.height;image.sizes=sizes;
    picture.append(source,image);
    image.srcset=srcset(item.sources.webp);image.src=item.webp;
    return picture;
  }
  async function select(next){
    if(!current)return;
    index=(next+current.media.length)%current.media.length;
    const item=current.media[index],ticket=++revision;
    frame.style.setProperty('--frame-ratio',item.width/item.height);
    const previous=stage.querySelector('picture.is-current');
    for(const node of [...stage.children])if(node!==previous)node.remove();
    const preview=document.createElement('div'),thumbnail=new Image();
    preview.className='gallery-image gallery-preview is-current';
    thumbnail.alt='';thumbnail.decoding='async';thumbnail.draggable=false;thumbnail.src=item.thumb;
    preview.append(thumbnail);
    const picture=pictureFor(item),image=picture.querySelector('img');
    stage.append(preview,picture);
    stage.setAttribute('aria-busy','true');
    position.textContent=(index+1)+' / '+current.media.length;
    caption.textContent=keepFinalWords(item.caption||item.title);
    Array.from(thumbs.children).forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
    try {
      await imageReady(image);
    }catch{
      if(ticket!==revision)return;
      picture.remove();previous?.remove();stage.setAttribute('aria-busy','false');
      caption.textContent=t('imageError')+' ';
      const retry=document.createElement('button');retry.type='button';retry.className='retry-frame';
      retry.textContent=t('retry');retry.onclick=()=>select(index);caption.append(retry);
      return;
    }
    if(ticket!==revision)return;
    picture.getBoundingClientRect();
    picture.classList.add('is-current');previous?.classList.remove('is-current');
    window.setTimeout(()=>{
      previous?.remove();
      preview.remove();
    },250);
    stage.setAttribute('aria-busy','false');
  }
  function populate(place, selected=0){
    ++revision;current=place;index=0;dialog.dataset.place=place.id;
    stage.replaceChildren();thumbs.replaceChildren();caption.textContent='';
    title.textContent=place.title;fitTitle();
    document.querySelector('#category').textContent=place.category;
    document.querySelector('#description').textContent=keepFinalWords(place.description);
    const section=placeSections[place.id];
    action.hidden=!section;
    if(section){
      const [path,label]=section;
      const current=links?.[place.id];
      const fallback=lang!=='ru'&&path.startsWith('/') ? '/'+lang+path : path;
      const target=typeof current==='string' && /^(?:\/(?!\/)|https:\/\/[^/])/i.test(current) && !/[\s\\]/.test(current) ? current : fallback;
      action.href=target.startsWith('/') ? new URL('..'+target,location.href).href : target;
      action.textContent=t(label);
    }else{
      action.removeAttribute('href');
      action.textContent='';
    }
    for(const [n,item] of place.media.entries()){
      const button=document.createElement('button'),img=document.createElement('img');
      button.type='button';button.setAttribute('aria-label',item.title);button.title=item.title;
      img.alt=item.alt||item.title;img.title=item.title;img.loading='lazy';img.decoding='async';img.src=item.thumb;
      button.append(img);button.addEventListener('click',()=>select(n));thumbs.append(button);
    }
    document.querySelector('#gallery-controls').hidden=place.media.length<2;
    select(selected);dialog.scrollTop=0;
  }

  function sync(){
    const requested=new URLSearchParams(location.hash.slice(1)).get('place');
    const place=byId.get(requested);
    if(place){
      if(!dialog.open){dialog.showModal();document.body.classList.add('has-detail');}
      if(current?.id!==place.id){
        populate(place);back.focus({preventScroll:true});
      }
    }else if(dialog.open){
      const closedId=current?.id;
      ++revision;current=null;setExpanded(false);stage.replaceChildren();thumbs.replaceChildren();
      dialog.close();document.body.classList.remove('has-detail');
      const marker=returnFocus?.isConnected ? returnFocus : document.querySelector('.marker[data-place="'+closedId+'"]');
      (marker && !marker.hidden ? marker : document.querySelector('#viewport')).focus({preventScroll:true});returnFocus=null;
    }
  }
  function close(){
    if(history.state?.riversidePlace){history.back();return;}
    const dest=new URL(location.href);dest.hash='';
    history.replaceState(null,'',dest);sync();
  }
  back.addEventListener('click',close);
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const {left,right,top,bottom}=dialog.getBoundingClientRect();
    if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)close();
  });
  dialog.addEventListener('cancel',event=>{
    event.preventDefault();
    if(dialog.classList.contains('media-expanded'))setExpanded(false);
    else close();
  });
  document.querySelector('#prev').addEventListener('click',()=>select(index-1));
  document.querySelector('#next').addEventListener('click',()=>select(index+1));
  dialog.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||!current)return;
    event.preventDefault();
    select({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:current.media.length-1}[event.key]);
  });
  let swipe=null;
  stage.addEventListener('pointerdown',event=>{
    swipe=event.pointerType==='touch'&&event.isPrimary?{x:event.clientX,y:event.clientY}:null;
  });
  // Keep a horizontal gallery swipe from starting inertial scrolling and
  // swallowing the next tap. Vertical scroll and pinch zoom remain native.
  stage.addEventListener('touchmove',event=>{
    if(!swipe||!event.cancelable||event.touches.length!==1)return;
    const touch=event.touches[0];
    if(Math.abs(touch.clientX-swipe.x)>Math.abs(touch.clientY-swipe.y))event.preventDefault();
  },{passive:false});
  stage.addEventListener('pointerup',event=>{
    if(!swipe)return;
    const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;swipe=null;
    if(Math.abs(dx)>44&&Math.abs(dy)<Math.abs(dx)*.6)select(index+(dx<0?1:-1));
  });
  stage.addEventListener('pointercancel',()=>swipe=null);
  window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);
  sync();
  function open(id,origin){
    if(!byId.has(id))return;
    returnFocus=origin;
    const dest=new URL(location.href);dest.hash='place='+encodeURIComponent(id);
    history.pushState({riversidePlace:id},'',dest);sync();
  }
  return {open, refresh(){if(current && dialog.open)populate(current,index);}};
}
