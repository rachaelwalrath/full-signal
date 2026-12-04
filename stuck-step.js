// Stuck step animation (CCB-20). Reusable component: put the <figure class="fs-stuck"> markup in a page
// and load this script. Styles live in styles.css (".fs-stuck", mapped to the site's tokens, light and dark).
// Behaviour as briefed: plays only while in view, pauses out of view, loops about every 17 seconds,
// phone layout under 600px wide, and prefers-reduced-motion shows the still end state (via window.__fsSeek).
(function(){
  const NS="http://www.w3.org/2000/svg";
  const root=document.querySelector('.fs-stuck');
  if(!root) return;
  const svg=root.querySelector('svg');
  const gL=svg.querySelector('#fsLanes'), gT=svg.querySelector('#fsLabels'), gK=svg.querySelector('#fsTokens');
  const pill=svg.querySelector('#fsPill'), cap=svg.querySelector('#fsCaption'), cnt=svg.querySelector('#fsCount');

  // Five generic steps. Step 1 (index 1) is the stuck one.
  const STEPS=["NEW WORK","WAITS ON YOU","THE WORK","INVOICE","PAID"];
  const X=[70,250,450,620,790];         // centre x of each step
  const TOP=40, H=170, MID=TOP+H/2;     // lane band
  const TW=16;                           // token size
  const STUCK=1;

  // draw lanes and labels
  STEPS.forEach((s,i)=>{
    const r=document.createElementNS(NS,'rect');
    r.setAttribute('class','lane'); r.setAttribute('rx','10');
    r.setAttribute('y',TOP); r.setAttribute('height',H);
    r.dataset.i=i; gL.appendChild(r);
  });
  // Layout: one line of labels on wide screens, two lines and bigger type on phones.
  function layout(){
    const narrow = root.getBoundingClientRect().width < 600;
    root.classList.toggle('narrow', narrow);
    gT.textContent='';
    STEPS.forEach((s,i)=>{
      const t=document.createElementNS(NS,'text');
      t.setAttribute('class','lbl'); t.setAttribute('x',X[i]); t.setAttribute('text-anchor','middle');
      const words=s.split(' '); const lines = narrow && words.length>1 ? [words[0], words.slice(1).join(' ')] : [s];
      lines.forEach((ln,k)=>{ const sp=document.createElementNS(NS,'tspan'); sp.setAttribute('x',X[i]); sp.setAttribute('y',TOP+H+(narrow?34:28)+k*26); sp.textContent=ln; t.appendChild(sp); });
      gT.appendChild(t);
    });
    const y = narrow ? {lbl:318,count:378,cap:372,note:410,vb:420} : {lbl:282,count:324,cap:320,note:350,vb:360};
    svg.querySelector('#fsCountLbl').setAttribute('y',y.lbl);
    cnt.setAttribute('y',y.count); cap.setAttribute('y',y.cap);
    svg.querySelector('#fsNote').setAttribute('y',y.note);
    svg.setAttribute('viewBox',`0 0 880 ${y.vb}`);
  }
  layout(); new ResizeObserver(layout).observe(root);
  const lanes=[...gL.children];
  function setLanes(w){ // w: 0..1 widening of the stuck step
    lanes.forEach((r,i)=>{
      const lw = i===STUCK ? 34+(120-34)*w : 90;
      r.setAttribute('x',X[i]-lw/2); r.setAttribute('width',lw);
    });
  }

  // timeline (seconds)
  const T_FIX=7.5, T_END=16, T_LOOP=17.5;
  const ARRIVE=0.4;
  const CAPTIONS=[[0,"One step waits on one person."],[3.2,"Everything behind it waits too."],[T_FIX,"Clear that step. The money moves."]];

  let jobs, stage, nextArrive, paid, tPrev, t0, running=false;

  function reset(){
    gK.textContent=''; jobs=[]; nextArrive=0; paid=0; cnt.textContent='0';
    // stage state: capacity + service time
    stage=[{cap:3,svc:.5,busy:[]},{cap:1,svc:2.2,busy:[]},{cap:3,svc:.9,busy:[]},{cap:3,svc:.5,busy:[]}];
  }
  function newJob(){
    const e=document.createElementNS(NS,'rect');
    e.setAttribute('width',TW); e.setAttribute('height',TW); e.setAttribute('rx','4');
    e.setAttribute('class','tok'); gK.appendChild(e);
    const j={el:e,s:0,state:'move',x:-20,y:MID-TW/2,tx:X[0],ty:MID-TW/2,done:0};
    jobs.push(j); return j;
  }
  function queueOf(s){ return jobs.filter(j=>j.s===s && j.state==='wait'); }

  function step(t,dt){
    const fixed = t>=T_FIX;
    if(fixed){ stage[STUCK].cap=3; stage[STUCK].svc=1.0; }
    // arrivals until T_END-3
    if(t>=nextArrive && t<T_END-3){ newJob(); nextArrive+=ARRIVE; }
    // move tokens toward target
    jobs.forEach(j=>{
      if(j.state==='move'||j.state==='wait'||j.state==='serve'||j.state==='done'){
        const k=Math.min(1,dt*7);
        j.x+=(j.tx-j.x)*k; j.y+=(j.ty-j.y)*k;
      }
      if(j.state==='move' && Math.abs(j.tx-j.x)<2){
        if(j.s>=STEPS.length-1){ j.state='done'; const k=paid%21; paid++; cnt.textContent=String(paid); j.el.setAttribute('class','tok paid'); j.tx=X[4]-33+(k%3)*25; j.ty=TOP+H-30-Math.floor(k/3)*22; }
        else j.state='wait';
      }
    });
    // service
    stage.forEach((st,s)=>{
      st.busy=st.busy.filter(b=>{
        if(t>=b.until){ b.j.s=s+1; b.j.state='move'; b.j.tx=X[s+1]; b.j.ty=MID-TW/2; b.j.el.setAttribute('class','tok'); return false;}
        return true;
      });
      const q=queueOf(s);
      while(st.busy.length<st.cap && q.length){
        const j=q.shift(); j.state='serve';
        st.busy.push({j,until:t+st.svc});
      }
      // place servers inside lane, queue piles to the left of the lane
      st.busy.forEach((b,idx)=>{ b.j.tx=X[s]-TW/2; b.j.ty=MID-TW/2+(idx-(st.busy.length-1)/2)*(TW+8); b.j.el.setAttribute('class','tok'); });
      queueOf(s).forEach((j,idx)=>{
        const col=Math.floor(idx/5), row=idx%5;
        const left = s===STUCK ? X[s]-(fixed?60:17)-14-col*(TW+6)-TW : X[s]-TW/2;
        j.tx=left; j.ty=MID-TW/2+(row-2)*(TW+6);
        j.el.setAttribute('class', s===STUCK ? 'tok wait':'tok');
      });
    });

    jobs.forEach(j=>{ j.el.setAttribute('x',j.x.toFixed(1)); j.el.setAttribute('y',j.y.toFixed(1)); });
    // widen lane, pill, caption
    const w = fixed ? Math.min(1,(t-T_FIX)/0.8) : 0;
    setLanes(w);
    const narrowNow=root.classList.contains('narrow'); const pwN=narrowNow?230:150;
    pill.querySelector('rect').setAttribute('width',pwN); pill.querySelector('rect').setAttribute('height',narrowNow?34:26);
    pill.querySelector('text').setAttribute('x',pwN/2); pill.querySelector('text').setAttribute('y',narrowNow?23:17.5);
    pill.setAttribute('transform',`translate(${Math.max(0,X[STUCK]-pwN/2)},${TOP-(narrowNow?42:34)})`);
    pill.setAttribute('opacity', t>2.2 && !fixed ? 1 : (fixed? Math.max(0,1-(t-T_FIX)*2):0));
    let c=CAPTIONS[0][1]; CAPTIONS.forEach(([ct,txt])=>{ if(t>=ct) c=txt; }); cap.textContent=c;
  }

  function frame(now){
    if(!running) return;
    const t=(now-t0)/1000, dt=Math.min(.05,(now-tPrev)/1000); tPrev=now;
    step(t,dt);
    if(t>=T_LOOP){ reset(); t0=now; }
    requestAnimationFrame(frame);
  }

  function start(){ if(running) return; running=true; reset(); t0=tPrev=performance.now(); requestAnimationFrame(frame); }

  window.__fsSeek=function(sec){ running=false; reset(); let t=0; const dt=1/60; while(t<sec){ step(t,dt); t+=dt; } };
  // Reduced motion: show the end state, still.
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    window.__fsSeek(16); return;
  }
  setLanes(0); cap.textContent=CAPTIONS[0][1];
  // Play when in view; pause when out of view.
  new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting) start(); else running=false;
  }),{threshold:.3}).observe(root);
})();
