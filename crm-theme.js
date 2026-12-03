// Light and dark mode on the CRM pages (CCB-16). Same behaviour as the theme script on every
// styles.css page: start from the system setting, then the header toggle switches it for this visit.
// Loaded with a plain <script> at the end of <body>, after the toggle button exists.
(function(){
  var root=document.documentElement;
  var theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  root.setAttribute('data-theme',theme);
  var btn=document.querySelector('[data-toggle]');
  if(!btn)return;
  var moon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var sun='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function set(){btn.innerHTML=theme==='dark'?sun:moon;btn.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' mode')}
  set();
  btn.addEventListener('click',function(){theme=theme==='dark'?'light':'dark';root.setAttribute('data-theme',theme);set()});
})();
