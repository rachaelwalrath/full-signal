// Site-wide click tracking (CCB-16). One event per click on any link, button, accordion or form
// control, sent to Vercel Web Analytics (the analytics tool already installed on every page) as the
// custom event "click" with two properties: track (the element's data-track name) and dest (where a
// link goes, without its query string). Vercel records the page path with every event itself.
//
// Names come from scripts/build-track.mjs, written into the HTML. Elements that scripts create in the
// browser (the hours calculator, the webinar banner) get a name here, on the same page-section-label
// pattern, the first time they are clicked. Links to HubSpot meetings pages also get the utm values
// here if they do not have them yet, so HubSpot shows which button produced each booking.
//
// Privacy: no form contents, no typed values and no personal data are ever sent; only the element's
// name and the link destination.
//
// Note (2026-12-02): Vercel only records custom events on a Pro or Enterprise plan. On the current
// Hobby plan these calls are accepted and dropped, and they start counting if the plan changes.
(function(){
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
  var SEL='a,button,summary,input,select,textarea,[role="tab"],[role="switch"]';
  var MEETINGS='meetings-na2.hubspot.com';

  function slug(s,n){return (s||'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean).slice(0,n||4).join('-')}
  function page(){var p=location.pathname.replace(/\.html$/,'').replace(/\/$/,'').replace(/^\//,'');return p?slug(p.replace(/\//g,' '),8):'home'}
  function section(el){
    var s=el.closest('section,article,aside');
    if(s)return slug(s.id||(s.className||'').split(/\s+/)[0]||s.tagName,3)||'section';
    var n=el.closest('nav');if(n&&!el.closest('footer'))return /mobile/i.test((n.className||'')+(n.getAttribute('aria-label')||''))?'mnav':'nav';
    if(el.closest('header'))return 'header';
    if(el.closest('footer'))return 'footer';
    if(el.closest('.wb'))return 'banner';
    return 'page';
  }
  function name(el){
    var t=el.getAttribute('data-track');if(t)return t;
    var text=el.getAttribute('aria-label')||'';
    if(!slug(text)&&/^(A|BUTTON|SUMMARY)$/.test(el.tagName))text=el.textContent;
    if(!slug(text)){var lb=(el.id&&document.querySelector('label[for="'+el.id+'"]'))||el.closest('label');text=lb?lb.textContent:(el.name||el.id||el.tagName)}
    var base=page()+'-'+section(el)+'-'+(slug(text)||el.tagName.toLowerCase());
    t=base;for(var n=2;document.querySelector('[data-track="'+t+'"]');n++)t=base+'-'+n;
    el.setAttribute('data-track',t);
    return t;
  }
  function withUtm(a,t){
    if(!a.href||a.href.indexOf(MEETINGS)<0)return;
    try{var u=new URL(a.href),want={utm_source:'website',utm_medium:'site',utm_content:t},ch=false;
      for(var k in want)if(!u.searchParams.get(k)){u.searchParams.set(k,want[k]);ch=true}
      if(ch)a.href=u.toString();}catch(e){}
  }
  // name anything a script added to the page (calculator, banner, blog sidebar) as soon as it appears
  function tagAll(rootEl){
    var list=rootEl.querySelectorAll?rootEl.querySelectorAll(SEL):[];
    for(var i=0;i<list.length;i++){var el=list[i];var t=name(el);if(el.tagName==='A')withUtm(el,t)}
  }
  function start(){
    tagAll(document);
    if(window.MutationObserver)new MutationObserver(function(ms){
      ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.matches&&n.matches(SEL)){var t=name(n);if(n.tagName==='A')withUtm(n,t)}tagAll(n)})});
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();

  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest(SEL);
    if(!el)return;
    var t=name(el),dest='';
    if(el.tagName==='A'){withUtm(el,t);var h=el.getAttribute('href')||'';dest=h.charAt(0)==='#'?h:(el.href||'').split('?')[0]}
    else if(el.getAttribute('aria-controls'))dest='#'+el.getAttribute('aria-controls');
    try{window.va('event',{name:'click',data:{track:t.slice(0,255),dest:dest.slice(0,255)}})}catch(err){}
  },true);
})();
