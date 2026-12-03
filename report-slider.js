// Compact sample report slider (CCB-17). One page at a time: previous and next buttons,
// a "Page n of 8" count, arrow keys and swipe. Pages are HTML in the page itself, so every
// page always loads. Markup: [data-rpt] > .rpt-viewport > .rpt-track > .rpt-page (one per page).
(function(){
  document.querySelectorAll('[data-rpt]').forEach(function(box){
    var track=box.querySelector('.rpt-track'),pages=[].slice.call(box.querySelectorAll('.rpt-page'));
    var count=box.querySelector('.rpt-count'),title=box.querySelector('.rpt-title'),i=0,n=pages.length;
    function go(k){
      i=(k+n)%n;
      track.style.transform='translateX('+(-100*i)+'%)';
      pages.forEach(function(p,j){p.setAttribute('aria-hidden',j===i?'false':'true')});
      if(count)count.textContent='Page '+(i+1)+' of '+n;
      if(title){var l=pages[i].getAttribute('aria-label')||'';title.textContent=l.replace(/^Page \d+ of \d+: /,'')}
    }
    box.querySelector('[data-rpt-prev]').addEventListener('click',function(){go(i-1)});
    box.querySelector('[data-rpt-next]').addEventListener('click',function(){go(i+1)});
    box.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});
    var x0=null;
    track.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    track.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)go(i+(dx<0?1:-1))},{passive:true});
    go(0);
  });
})();
