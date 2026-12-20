(() => {
  'use strict';
  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  const stage = document.querySelector('[data-story-stage]');
  if (!gsap || !ScrollTrigger || !stage) return;
  gsap.registerPlugin(ScrollTrigger);
  const panels = [...stage.querySelectorAll('[data-story-frame]')];
  const count = stage.querySelector('[data-story-count]');
  const line = stage.querySelector('[data-story-progress]');
  const story = stage.closest('.story');
  const mm = gsap.matchMedia();
  const opt = ' and (prefers-reduced-motion: no-preference)';

  mm.add('(min-width: 800px) and (min-height: 570px)' + opt, () => {
    stage.classList.add('story-enhanced');
    let active = -1;
    const setActive = index => {
      if (index === active) return;
      active = index;
      stage.dataset.chapter = String(index + 1);
      count.textContent = String(index + 1).padStart(2,'0');
      panels.forEach((p,i) => {
        p.inert = i !== index;
        p.toggleAttribute('data-active', i === index);
      });
    };
    setActive(0);
    gsap.set(line,{scaleX:0});
    gsap.set(panels,{zIndex:i=>i+1});
    gsap.set(panels.slice(1),{clipPath:'inset(100% 0 0 0)'});
    const tl = gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      id:'portfolio-showreel', trigger:stage, start:'top top',
      end:()=>'+='+Math.round(innerHeight*2.65),pin:true,scrub:.34,anticipatePin:1,
      invalidateOnRefresh:true
    }});
    tl.to(line,{scaleX:1,duration:3},0);
    const startTimes = [0,.78,1.76];
    panels.forEach((panel,i)=>{
      const at=startTimes[i], img=panel.querySelector('img'), copy=panel.querySelector('.story-copy');
      if (i) {
        tl.to(panel,{clipPath:'inset(0% 0 0 0)',duration:.52},at);
        tl.fromTo(copy,{y:48,opacity:.38},{y:0,opacity:1,duration:.51,immediateRender:false},at+.10);
      }
      tl.fromTo(img,{scale:i?1.11:1.02,yPercent:i?4:0},{scale:1.18,yPercent:-2,duration:i===2?1.22:1.09,immediateRender:false},at);
      if (i<2) tl.to(copy,{y:-34,opacity:.54,duration:.35},startTimes[i+1]-.14);
    });
    tl.eventCallback('onUpdate',() => {const t=tl.time();setActive(t>=2.19?2:t>=1.21?1:0);});
    Promise.allSettled(panels.map(p=>p.querySelector('img').decode())).then(()=>ScrollTrigger.refresh());
    return () => {
      stage.classList.remove('story-enhanced');
      panels.forEach(p=>{p.inert=false;p.removeAttribute('data-active');});
      delete stage.dataset.chapter;
    };
  });

  mm.add(opt.trim().replace(/^and /,''), () => {
    gsap.to('.hero-copy',{yPercent:-14,opacity:.7,ease:'none',scrollTrigger:{
      id:'portfolio-hero-exit',trigger:'.hero',start:'top top',end:'bottom top',scrub:true
    }});
    gsap.utils.toArray('.story-intro h2,.creator-copy h2,.practice-grid article,.lab-grid a').forEach((el,i)=>{
      gsap.fromTo(el,{y:27,opacity:.6},{y:0,opacity:1,ease:'none',scrollTrigger:{
        id:'portfolio-reveal-'+i,trigger:el,start:'top 96%',end:'top 64%',scrub:true
      }});
    });
  });

  mm.add('not all and (min-width: 800px) and (min-height: 570px)', () => {
    const mobileMotion=gsap.matchMedia();
    mobileMotion.add('(prefers-reduced-motion: no-preference)',()=>{
      panels.forEach(panel=>gsap.fromTo(panel.querySelector('img'),{scale:1.03},{scale:1.11,ease:'none',scrollTrigger:{
        trigger:panel,start:'top bottom',end:'bottom top',scrub:true
      }}));
    });
    return ()=>mobileMotion.revert();
  });
})();