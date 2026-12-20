(() => {
  'use strict';
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const hero=q('.hero-field'), reel=q('[data-reel]'), play=q('[data-reel-toggle]');
  const reelProgress=q('[data-reel-progress]'), reelError=q('[data-reel-error]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let intention=null, starting=false, seen=false, reelWatching=false;
  const allowAuto=()=>!motion.matches && !navigator.connection?.saveData && !/^(slow-2g|2g)$/.test(navigator.connection?.effectiveType||'');
  const wantsPlayback=()=>intention??allowAuto();
  function updateReelButton() {
    const playing=!reel.paused;
    hero.classList.toggle('is-playing',playing);
    play.setAttribute('aria-pressed',String(playing));
    play.innerHTML=playing?'<span aria-hidden="true">Ⅱ</span> Pause film':'<span aria-hidden="true">▶</span> Play film';
  }
  async function syncReel(explicit=false) {
    if(!seen||document.hidden||!wantsPlayback()){
      if(!reel.paused)reel.pause();
      return;
    }
    if(starting||!reel.paused)return;
    starting=true;
    try{
      if(!reel.getAttribute('src')) reel.src=reel.dataset.src;
      await reel.play();
      if(!seen||document.hidden||!wantsPlayback())reel.pause();
    }catch{
      if(explicit)reelError.textContent='The film could not load. The still is shown instead.';
    }finally{
      starting=false;
      updateReelButton();
    }
  }
  if(reel && play){
    play.addEventListener('click',()=>{
      intention=reel.paused;
      reelError.textContent='';
      if(intention)seen=true;
      syncReel(true);
    });
    reel.addEventListener('playing',()=>{hero.classList.add('has-video-frame');reelError.textContent='';updateReelButton();});
    reel.addEventListener('pause',updateReelButton);
    reel.addEventListener('ended',updateReelButton);
    reel.addEventListener('error',()=>{hero.classList.remove('has-video-frame');updateReelButton();});
    reel.addEventListener('timeupdate',()=>{
      if(Number.isFinite(reel.duration)&&reel.duration>0)reelProgress.style.transform='scaleX('+Math.max(.008,reel.currentTime/reel.duration)+')';
    });
    const startWatching=()=>{ reelWatching=true;
      if('IntersectionObserver' in window){
        new IntersectionObserver(([entry])=>{seen=entry.isIntersecting && entry.intersectionRatio>=.15;syncReel();},{threshold:[0,.15]}).observe(hero);
      }else{seen=true;syncReel();}
    };
    const poster=q('.hero-visual picture img');
    const startAfterPaint=()=>requestAnimationFrame(()=>requestAnimationFrame(startWatching));
    if(poster?.complete)startAfterPaint();else poster?.addEventListener('load',startAfterPaint,{once:true});
    poster?.addEventListener('error',startAfterPaint,{once:true});
    document.addEventListener('visibilitychange',()=>syncReel());
    motion.addEventListener('change',()=>syncReel());
    navigator.connection?.addEventListener?.('change',()=>syncReel());
  }

  const mast=q('.mast'), nav=qa('.mast nav a[href^="#"]');
  const landmarks=nav.map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(x=>x[1]);
  let navFrame=0;
  function refreshNav(){
    navFrame=0;
    if(hero && reel && reelWatching){
      const b=hero.getBoundingClientRect();
      const isVisible=Math.min(innerHeight,b.bottom)-Math.max(0,b.top)>=b.height*.15;
      if(isVisible!==seen){seen=isVisible;syncReel();}
    }
    mast?.classList.toggle('mast-compact',scrollY>45);
    const active=[...landmarks].reverse().find(([,section])=>section.getBoundingClientRect().top<=120)?.[0];
    nav.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  }
  addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(refreshNav);},{passive:true});
  addEventListener('resize',refreshNav,{passive:true});
  refreshNav();

  const archive=q('[data-archive-image]'), caption=q('[data-archive-caption]');
  qa('[data-preview]').forEach(row=>{
    const select=()=>{
      qa('[data-preview][data-active]').forEach(x=>x.removeAttribute('data-active'));
      row.setAttribute('data-active','');
      if(archive.getAttribute('src')!==row.dataset.preview) archive.src=row.dataset.preview;
      caption.textContent=row.dataset.caption;
    };
    row.addEventListener('mouseenter',select);
    row.addEventListener('focus',select);
  });

  const lens=q('[data-lens-print]'), base=q('[data-lens-base]'), clean=q('[data-lens-clean]'), lensCaption=q('[data-lens-caption]'), full=q('[data-lens-full]');
  const lensButtons=qa('[data-lens-src]');
  lensButtons.forEach(b=>b.addEventListener('click',()=>{
    lensButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const title=b.childNodes[1]?.textContent.trim() || 'Editor';
    base.src=clean.src=b.dataset.lensSrc;
    base.alt='Real SM Engine '+title+' capture';
    lensCaption.textContent=title.toUpperCase()+' / ORIGINAL CAPTURE';
  }));
  if(lens && full){
    lens.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch')return;
      const box=lens.getBoundingClientRect();
      lens.style.setProperty('--lx',Math.round((event.clientX-box.left)/box.width*1000)/10+'%');
      lens.style.setProperty('--ly',Math.round((event.clientY-box.top)/box.height*1000)/10+'%');
    },{passive:true});
    full.addEventListener('click',()=>{
      const shown=lens.classList.toggle('full');
      full.setAttribute('aria-pressed',String(shown));
      full.textContent=shown?'USE THE LENS':'SHOW ORIGINAL';
    });
  }

  const gsap=window.gsap, ST=window.ScrollTrigger;
  if(!gsap||!ST)return;
  gsap.registerPlugin(ST);
  const mm=gsap.matchMedia(), stage=q('[data-feature-stage]'), strip=q('[data-feature-strip]');
  const cards=qa('.feature-card',strip), count=q('[data-strip-count]');
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
    gsap.to('.hero-visual',{scale:1.075,yPercent:5,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    gsap.fromTo('.manifest-copy .reveal-line>span',{yPercent:86},{yPercent:0,stagger:.14,ease:'none',scrollTrigger:{trigger:'.manifest',start:'top 95%',end:'top 48%',scrub:true}});
    gsap.fromTo('.manifest-frame',{rotation:7,y:24},{rotation:2,y:0,ease:'none',scrollTrigger:{trigger:'.manifest-frame',start:'top 96%',end:'top 55%',scrub:true}});
  });
  mm.add('(min-width: 850px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)',()=>{
    stage.classList.add('enhanced');
    const distance=()=>Math.max(0,Math.ceil(strip.getBoundingClientRect().width-stage.clientWidth+2*parseFloat(getComputedStyle(stage).paddingLeft)));
    let last=0;
    const anim=gsap.to(strip,{x:()=>-distance(),force3D:true,ease:'none',scrollTrigger:{
      id:'field-cuts',trigger:stage,pin:true,start:'top 14%',end:()=>'+='+Math.max(800,distance()*1.10),scrub:.37,anticipatePin:1,invalidateOnRefresh:true,
      onUpdate(self){const active=Math.min(cards.length-1,Math.round(self.progress*(cards.length-1)));if(active!==last){last=active;count.textContent=String(active+1).padStart(2,'0')+' / 03';}}
    }});
    const focusCard=e=>{
      const card=e.target.closest('.feature-card');
      if(!card||!card.matches(':focus-visible'))return;
      const index=cards.indexOf(card), st=anim.scrollTrigger;
      if(index<0||!st)return;
      const current=card.getBoundingClientRect();
      if(current.left>=0&&current.right<=innerWidth)return;
      // Keyboard navigation can bring a pinned card fully into view.
      stage.scrollLeft=0;
      scrollTo({top:st.start+(st.end-st.start)*(index/(cards.length-1)),behavior:'instant'});
    };
    stage.addEventListener('focusin',focusCard);
    return ()=>{
      stage.removeEventListener('focusin',focusCard);
      stage.classList.remove('enhanced');
      count.textContent='01 / 03';
    };
  });
})();
