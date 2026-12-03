// Copy buttons for prompt blocks (CCB-19). Markup: <button data-copy-target="id">Copy</button>
// next to <pre id="id">. Copies the exact text of the block, then confirms for two seconds.
(function(){
  document.querySelectorAll('[data-copy-target]').forEach(function(btn){
    var src=document.getElementById(btn.getAttribute('data-copy-target'));if(!src)return;
    var label=btn.textContent;
    btn.addEventListener('click',function(){
      var text=src.textContent;
      function done(ok){btn.textContent=ok?'Copied':'Select and copy';btn.setAttribute('aria-live','polite');setTimeout(function(){btn.textContent=label},2000)}
      if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(function(){done(true)},function(){done(fallback(text))})}
      else done(fallback(text));
    });
  });
  function fallback(text){
    var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}
    document.body.removeChild(ta);return ok;
  }
})();
