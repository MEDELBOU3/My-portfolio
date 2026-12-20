(() => {
  'use strict';
  const gsap = window.gsap;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine)');
  const q = (s, root = document) => root.querySelector(s);
  const qa = (s, root = document) => [...root.querySelectorAll(s)];
  let mm;
  if (gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero .clip > span', {yPercent: 108, duration: .95, stagger: .13, ease: 'power4.out', delay: .07, clearProps: 'transform'});
      gsap.from('.hero-kicker,.hero-deck,.hero-foot', {y: 11, opacity: 0, duration: .65, stagger: .07, ease: 'power2.out', delay: .22, clearProps: 'opacity,transform'});
      if (window.ScrollTrigger) {
        qa('.project').forEach(section => gsap.from(q('img', section), {
          clipPath:'inset(7% 0 5% 0)', duration:.8, ease:'power3.out', clearProps:'clipPath',
          scrollTrigger:{trigger:section,start:'top 88%',once:true}
        }));
      }
    });
  }

  const dialog = q('.project-dialog');
  if (dialog?.showModal) {
    let lastLink, project, transition, fromHistory = false;
    function resetTransition() {
      if (transition) { transition.kill(); transition = null; }
      q('.transition-image',dialog)?.remove();
      q('.case-hero img',dialog)?.style.removeProperty('visibility');
    }
    function open(id, link, record) {
      const template = document.getElementById('case-' + id);
      if (!template || project === id && dialog.open) return;
      resetTransition();
      lastLink = link || q('[data-project="' + id + '"] a');
      const original = lastLink && q('.media img', lastLink);
      const rect = original?.getBoundingClientRect();
      dialog.replaceChildren(template.content.cloneNode(true));
      q('.case-close',dialog).addEventListener('click', () => dialog.close());
      project = id;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      q('.case-close',dialog).focus({preventScroll:true});
      if (record) history.pushState({portfolioCase:id},'', '#project-' + id);
      const to = q('.case-hero img',dialog);
      if (gsap && !motion.matches && original?.complete && original?.naturalWidth && rect?.width && rect.bottom > 0 && rect.top < innerHeight) {
        const target = to.getBoundingClientRect();
        const clone = document.createElement('img');
        clone.src = original.currentSrc || original.src;
        clone.alt = '';
        clone.className = 'transition-image';
        clone.setAttribute('aria-hidden','true');
        Object.assign(clone.style,{position:'fixed',zIndex:'5',objectFit:'cover',pointerEvents:'none',margin:0,maxWidth:'none'});
        to.style.visibility = 'hidden';
        dialog.append(clone);
        gsap.set(clone,{left:rect.left,top:rect.top,width:rect.width,height:rect.height});
        transition = gsap.to(clone,{left:target.left,top:target.top,width:target.width,height:target.height,duration:.62,ease:'power3.inOut',onComplete:resetTransition});
      }
    }
    qa('.project .tile').forEach(link => link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const id = link.closest('.project').dataset.project;
      if (!document.getElementById('case-' + id)) return;
      e.preventDefault(); open(id,link,true);
    }));
    dialog.addEventListener('close', () => {
      const old = project;
      resetTransition();
      project = null;
      if (!fromHistory && location.hash === '#project-' + old) {
        if (history.state?.portfolioCase === old) history.back();
        else history.replaceState(null,'','#work');
      }
      fromHistory = false;
      lastLink?.focus({preventScroll:true});
    });
    const route = () => {
      const found = /^#project-([a-z0-9-]+)$/.exec(location.hash);
      if (found && document.getElementById('case-' + found[1])) {
        open(found[1],null,false);
      } else if (dialog.open) { fromHistory = true; dialog.close(); }
    };
    addEventListener('popstate',route);
    addEventListener('resize',resetTransition,{passive:true});
    motion.addEventListener('change',resetTransition);
    route();
  }

  const hero=q('.hero'), picture=q('.hero-image'), canvas=q('.hero-fx');
  if (!hero || !picture || !canvas || motion.matches || !pointer.matches) return;
  const boot = () => {
    if (!picture.naturalWidth) return;
    try { if (!runShader()) useImageMotion(); }
    catch { canvas.classList.remove('ready'); useImageMotion(); }
  };
  if (picture.complete) boot(); else picture.addEventListener('load',boot,{once:true});

  function useImageMotion() {
    canvas.dataset.effect = 'image-fallback';
    hero.classList.add('image-motion');
    hero.addEventListener('pointermove', e => {
      if (motion.matches || !pointer.matches || e.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty('--pan-x', (((e.clientX-rect.left) / rect.width-.5)*11).toFixed(1)+'px');
      hero.style.setProperty('--pan-y', (((e.clientY-rect.top) / rect.height-.5)*8).toFixed(1)+'px');
    }, {passive:true});
    hero.addEventListener('pointerleave', () => {
      hero.style.removeProperty('--pan-x');hero.style.removeProperty('--pan-y');
    }, {passive:true});
  }

  function runShader() {
    const gl = canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
    if (!gl) return false;
    const program = gl.createProgram();
    function shader(type,source) {
      const item=gl.createShader(type); gl.shaderSource(item,source); gl.compileShader(item);
      if (!gl.getShaderParameter(item,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(item));
      gl.attachShader(program,item);
    }
    shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 v; void main(){v=(pos+1.0)*0.5;gl_Position=vec4(pos,0.,1.);}');
    shader(gl.FRAGMENT_SHADER,[
      'precision mediump float; varying vec2 v; uniform sampler2D frame;',
      'uniform vec2 fit,shift,aspect; uniform float strength;',
      'void main(){ vec2 uv=vec2(v.x,1.0-v.y);',
      'vec2 center=vec2(.5,.48); vec2 cover=center+(uv-center)*fit;',
      'vec2 point=vec2(.5,.5)+shift*.43; vec2 d=(uv-point)*aspect;',
      'float aura=exp(-dot(d,d)*16.0)*strength;',
      'vec2 offset=shift*.010+shift*aura*.015;',
      'vec3 color=texture2D(frame,clamp(cover+offset, .001, .999)).rgb;',
      'color+=aura*.032*vec3(.79,1.,.72);',
      'gl_FragColor=vec4(color,1.);}'
    ].join('\n'));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,picture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if (gl.getError() !== gl.NO_ERROR) return false;
    const uniform = name => gl.getUniformLocation(program,name);
    const u={fit:uniform('fit'),shift:uniform('shift'),aspect:uniform('aspect'),strength:uniform('strength')};
    let x=0,y=0,s=0,tx=0,ty=0,ts=0,raf=0,visible=true,lost=false;
    const draw=()=>{
      raf=0;if (!visible || lost || document.hidden || motion.matches || !pointer.matches) return;
      x+=(tx-x)*.13;y+=(ty-y)*.13;s+=(ts-s)*.13;
      gl.uniform2f(u.shift,x,y);gl.uniform1f(u.strength,s);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      canvas.classList.add('ready');
      if (Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(ts-s)>.002) queue();
    };
    const queue=()=>{if(!raf)raf=requestAnimationFrame(draw);};
    const size=()=>{
      const w=hero.clientWidth,h=hero.clientHeight;
      if(!w||!h)return;
      const scale=Math.min(devicePixelRatio || 1,1.5,1800/w,1300/h);
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      gl.viewport(0,0,canvas.width,canvas.height);
      const a=w/h,img=picture.naturalWidth/picture.naturalHeight;
      gl.uniform2f(u.fit,Math.min(1,a/img),Math.min(1,img/a));
      gl.uniform2f(u.aspect,a,1);queue();
    };
    hero.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch')return;
      const r=hero.getBoundingClientRect();
      tx=Math.max(-1,Math.min(1, (e.clientX-r.left)/r.width*2-1));
      ty=Math.max(-1,Math.min(1, (e.clientY-r.top)/r.height*2-1));
      ts=1;queue();
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{tx=ty=ts=0;queue();},{passive:true});
    new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)queue();}).observe(hero);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)queue();});
    motion.addEventListener('change',()=>{canvas.classList.remove('ready');if(!motion.matches)queue();});
    pointer.addEventListener('change',()=>{canvas.classList.remove('ready');if(pointer.matches)queue();});
    canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.classList.remove('ready');useImageMotion();},{once:true});
    canvas.dataset.effect = 'webgl';
    size();
    return true;
  }
})();
