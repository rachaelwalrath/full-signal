// Download forms on the hidden /get pages (CCB-23). Each form posts to HubSpot's public form
// submission endpoint (no API key): portal 247391286, the form ID in data-form-id. It sends the
// fields, the hidden Lead source (website) and the page's Lead source detail, plus the HubSpot
// tracking cookie (hutk) and the page URL with its utm values, so the visit history joins the
// contact. On success it goes to the page's thank-you page, carrying the utm values along.
(function(){
  var PORTAL='247391286';
  var MAIN_FORM='226f39cf-1f5d-4ed9-b1e9-79e4042c6652'; // HubSpot form "Website download"
  document.querySelectorAll('form[data-get-form]').forEach(function(form){
    var msg=form.querySelector('.get-msg'),btn=form.querySelector('button[type=submit]');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.checkValidity()){form.reportValidity();return}
      var formId=form.getAttribute('data-form-id')||MAIN_FORM;
      var extra=[].slice.call(form.querySelectorAll('[data-extra]'));
      // until its own HubSpot form exists, the sample report posts to "Website download" without the two questions
      if(formId.indexOf('TODO')===0){formId=MAIN_FORM;extra=[]}
      var fields=[
        {name:'firstname',value:form.firstname.value.trim()},
        {name:'email',value:form.email.value.trim()},
        {name:'lead_source',value:'website'},
        {name:'lead_source_detail',value:form.getAttribute('data-detail')}
      ];
      extra.forEach(function(el){fields.push({name:el.name,value:el.value})});
      var m=document.cookie.match(/(?:^|; )hubspotutk=([^;]+)/);
      var context={pageUri:location.href,pageName:document.title};
      if(m)context.hutk=decodeURIComponent(m[1]);
      btn.disabled=true;msg.hidden=true;
      fetch('https://api.hsforms.com/submissions/v3/integration/submit/'+PORTAL+'/'+formId,{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:fields,context:context})
      }).then(function(r){
        if(!r.ok)throw new Error(r.status);
        location.href=form.getAttribute('data-thanks')+location.search;
      }).catch(function(){
        btn.disabled=false;msg.hidden=false;
        msg.textContent='That did not go through. Please try again, or email rachael.walrath@fullsignaladvisory.com and we will send it.';
      });
    });
  });
})();
