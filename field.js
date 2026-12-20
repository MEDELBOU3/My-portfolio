(() => {
  'use strict';
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const hero=q('.hero-field'), reel=q('[data-reel]'), play=q('[data-reel-toggle]');
  const reelLabel=q('[data-reel-label]'), reelProgress=q('[data-reel-progress]'), reelError=q('[data-reel-error]');
  let pending=false, pauseForScroll=false;
  function paintReel() {
    const showing=!reel.paused;
    hero.classList.toggle('is-playing',showing);
    play.setAttribute('aria-pressed',String(showing));
    play.innerHTML=showing?'<span aria-hidden="true">Ⅱ</span> Pause render':'<span aria-hidden="true">▶</span> Play real render';
    reelLabel.textContent=showing?'KINETIC STUDIES / SM ENGINE RENDER':'KINETIC STUDIES / COVER ART';
    if(!showing)reelProgress.style.transform='scaleX(.11)';
  }
  if(reel && play){
    play.addEventListener('click',async()=>{
      if(pending)return;
      reelError.textContent='';
      if(!reel.paused){pauseForScroll=false;reel.pause();return;}
      pending=true;
      try{await reel.play();}
      catch{reelError.textContent='Render unavailable. The cover remains visible.';}
      finally{pending=false;paintReel();}
    });
    for(const e of ['playing','pause','ended'])reel.addEventListener(e,paintReel);
    reel.addEventListener('timeupdate',()=>{
      if(!reel.paused && Number.isFinite(reel.duration)) reelProgress.style.transform='scaleX('+Math.max(.008,reel.currentTime/reel.duration)+')';
    });
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting && !reel.paused){pauseForScroll=true;reel.pause();}
      else if(entry.isIntersecting && pauseForScroll){pauseForScroll=false;reel.play().catch(()=>{});}
    },{threshold:.12}).observe(hero);
  }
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
  mm.add('(min-width: 850px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)',()=>{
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
