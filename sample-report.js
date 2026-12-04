// Homepage sample report section (CCB-21). Five points as tabs beside the matching report page.
// The open point's line fills over 7 seconds, then the next point opens; any click or key press on a
// point stops auto-advance for good. Reduced motion: no auto-advance and no fill. Auto-advance only
// runs while the section is on screen. The download form opens the Beehiiv subscribe page.
(function(){
  var sec=document.querySelector('.sr');if(!sec)return;
  var tabs=[].slice.call(sec.querySelectorAll('[role="tab"]'));
  var pages=[].slice.call(sec.querySelectorAll('.sr-paper .rpt-page'));
  var label=sec.querySelector('.sr-page'),panel=sec.querySelector('[role="tabpanel"]');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=7000,i=0,auto=!reduce,visible=false,start=0,raf=0;
  if(reduce)sec.classList.add('sr-still');

  function show(k,focus){
    i=(k+tabs.length)%tabs.length;
    tabs.forEach(function(t,n){var on=n===i;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;t.closest('.sr-point').classList.toggle('open',on);t.closest('.sr-point').querySelector('.sr-fill i').style.transform='scaleX(0)'});
    var pg=tabs[i].getAttribute('data-page');
    pages.forEach(function(p){p.hidden=p.getAttribute('data-page')!==pg});
    label.textContent='Page '+pg+' of 8';
    panel.setAttribute('aria-labelledby',tabs[i].id);
    if(focus)tabs[i].focus();
    start=performance.now();
  }
  function stop(){auto=false;cancelAnimationFrame(raf);tabs.forEach(function(t){t.closest('.sr-point').querySelector('.sr-fill i').style.transform='scaleX(0)'});sec.classList.add('sr-still')}
  var last=performance.now();
  function tick(now){
    if(!auto)return;
    if(!visible)start+=now-last; // hold the fill where it is while off screen
    last=now;
    var f=Math.min(1,(now-start)/DUR);
    tabs[i].closest('.sr-point').querySelector('.sr-fill i').style.transform='scaleX('+f+')';
    if(f>=1)show(i+1);
    raf=requestAnimationFrame(tick);
  }
  tabs.forEach(function(t,n){t.addEventListener('click',function(){stop();show(n)})});
  sec.querySelector('[role="tablist"]').addEventListener('keydown',function(e){
    var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if(k){e.preventDefault();stop();show(i+k,true)}
    else if(e.key==='Home'){e.preventDefault();stop();show(0,true)}
    else if(e.key==='End'){e.preventDefault();stop();show(tabs.length-1,true)}
  });
  show(0);
  if(auto){
    new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting})},{threshold:.5}).observe(sec.querySelector('.sr-tabs'));
    raf=requestAnimationFrame(tick);
  }

  // download form: Beehiiv subscribe page in a new tab, with the email and the sample-report tag
  var form=sec.querySelector('[data-sr-form]');
  if(form)form.addEventListener('submit',function(){
    if(!form.checkValidity())return;
    setTimeout(function(){form.querySelector('.sr-done').hidden=false},50);
  });
})();
