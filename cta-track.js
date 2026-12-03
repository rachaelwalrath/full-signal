// Booking and contact buttons on the CRM pages (/crm-scalability-assessment, /salesforce, /iris).
// Each button carries data-book="<value>"; the same value is in its utm_content, so every button can be told apart.
// Passes utm_source, utm_medium and utm_campaign from the visitor's URL through to the button links
// (the site's own values stay when the visitor has none). utm_content always stays the button's own value.
// Click events: since CCB-16 every click on the site, these buttons included, is sent once by /track.js.
(function(){
  var q=new URLSearchParams(location.search),keys=['utm_source','utm_medium','utm_campaign'];
  var buttons=document.querySelectorAll('[data-book]');
  if(keys.some(function(k){return q.get(k)})){
    buttons.forEach(function(a){
      var u=new URL(a.href);
      keys.forEach(function(k){if(q.get(k))u.searchParams.set(k,q.get(k))});
      a.href=u.toString();
    });
  }
})();
