'use strict';
(function(){
  const group=document.getElementById('gallery-videos');
  const toggle=document.getElementById('motion-preview-toggle');
  if(!group||!toggle||!('IntersectionObserver' in window))return;
  const videos=[...group.querySelectorAll('video')];
  const ratios=new Map();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let enabled=!reduced?.matches&&!navigator.connection?.saveData;
  let active=null;
  const update=()=>{
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.textContent=enabled?'Motion previews: on':'Motion previews: off';
  };
  const stopPreview=()=>{
    if(!active)return;
    const previous=active;active=null;
    previous.loop=false;
    if(!previous.paused)previous.pause();
  };
  const choose=()=>{
    if(!enabled||document.hidden){stopPreview();return;}
    const eligible=videos.filter(v=>(ratios.get(v)||0)>=.55&&!v.closest('[data-category]')?.hidden);
    const next=eligible.includes(active)?active:eligible.sort((a,b)=>(ratios.get(b)||0)-(ratios.get(a)||0))[0];
    if(next===active)return;
    stopPreview();
    if(!next)return;
    active=next;
    for(const other of videos)if(other!==next&&!other.paused)other.pause();
    next.muted=true;next.loop=true;
    try{
      const playing=next.play();
      playing?.catch(()=>{
        if(active===next){stopPreview();enabled=false;update();}
      });
    }catch{stopPreview();enabled=false;update();}
  };
  for(const video of videos){
    video.addEventListener('play',()=>{
      // Native controls remain available even if motion previews are disabled.
      if(video!==active){
        enabled=false;stopPreview();update();
        video.loop=false;
        for(const other of videos)if(other!==video&&!other.paused)other.pause();
      }
    });
    video.addEventListener('pause',()=>{
      if(video!==active)return;
      if(video.closest('[data-category]')?.hidden){active=null;video.loop=false;choose();return;}
      // A visitor explicitly pausing a preview must not have it restart automatically.
      active=null;video.loop=false;enabled=false;update();
    });
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)ratios.set(entry.target,entry.intersectionRatio);
    choose();
  },{threshold:[0,.55,.8,1]});
  videos.forEach(v=>observer.observe(v));
  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    if(enabled)for(const video of videos)if(!video.paused)video.pause();
    update();choose();
  });
  reduced?.addEventListener?.('change',e=>{
    if(e.matches){enabled=false;stopPreview();update();}
  });
  document.addEventListener('visibilitychange',choose);
  toggle.hidden=false;update();
})();
